// POSTMARK PANIC — run state, map generation and the combat engine.
// Pure logic: rendering lives in render.js, input wiring in main.js.
import { CARDS, STARTER_DECK, REWARD_POOL, FOES, DISTRICTS, RELICS, EVENTS } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
let uid = 1;
export const mkCard = id => ({ uid: uid++, id, up: false, held: 0 });

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng, screen: 'title', district: 0, hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map(mkCard), relics: [], potions: ['tonic'],
    map: null, node: null, combat: null, reward: null, shop: null, event: null,
    log: [], kills: 0, started: Date.now(), album: loadAlbum(),
  };
  run.map = genMap(rng, 0);
  return run;
}
function loadAlbum() {
  try { return JSON.parse(localStorage.getItem('postmark-album') || '{"runs":0,"wins":0,"best":0}'); }
  catch { return { runs: 0, wins: 0, best: 0 }; }
}
export function saveAlbum(run, won) {
  run.album.runs++; if (won) run.album.wins++;
  run.album.best = Math.max(run.album.best, run.district * 100 + run.kills);
  try { localStorage.setItem('postmark-album', JSON.stringify(run.album)); } catch { /* offline file */ }
}

// Branching map: 8 rows, last row is the boss. Each node links to 1-2 nodes above.
export function genMap(rng, district) {
  const rows = [];
  const kinds = ['fight','fight','fight','event','rest','shop','elite'];
  for (let r = 0; r < 8; r++) {
    const n = r === 7 ? 1 : ri(rng, 2, 4);
    const row = [];
    for (let i = 0; i < n; i++) {
      let kind = 'fight';
      if (r === 7) kind = 'boss';
      else if (r === 6) kind = 'rest';
      else if (r > 0) kind = kinds[ri(rng, 0, kinds.length - 1)];
      row.push({ id: `${r}-${i}`, row: r, col: i, kind, next: [], done: false });
    }
    rows.push(row);
  }
  for (let r = 0; r < 7; r++) {
    for (const node of rows[r]) {
      const above = rows[r + 1];
      const near = above.filter(a => Math.abs(a.col / Math.max(1, above.length - 1) - node.col / Math.max(1, rows[r].length - 1)) < 0.55);
      const pool = near.length ? near : above;
      node.next = shuffle(rng, pool).slice(0, ri(rng, 1, Math.min(2, pool.length))).map(a => a.id);
    }
    // every node above must be reachable
    for (const a of rows[r + 1]) {
      if (!rows[r].some(n => n.next.includes(a.id))) rows[r][ri(rng, 0, rows[r].length - 1)].next.push(a.id);
    }
  }
  return { district, rows, current: null };
}
export const nodeById = (map, id) => map.rows.flat().find(n => n.id === id);
export function reachable(run) {
  if (!run.map.current) return run.map.rows[0].map(n => n.id);
  const cur = nodeById(run.map, run.map.current);
  return cur ? cur.next : [];
}

function foeInstance(rng, id, district) {
  const f = FOES[id];
  const hp = Math.round(ri(rng, f.hp[0], f.hp[1]) * 0.88) + district * 5;
  return { id, name: f.name, icon: f.icon, hue: f.hue, hp, maxHp: hp, block: 0,
           muscle: 0, stamp: 0, tangle: 0, moveIdx: ri(rng, 0, f.moves.length - 1), flash: 0 };
}
export function intentOf(foe, offset = 0) {
  const moves = FOES[foe.id].moves;
  const mv = moves[(foe.moveIdx + offset) % moves.length];
  if (mv.k === 'hit') {
    // A previewed hit must price in what happens before it lands: a buff
    // queued ahead of it raises Muscle, and Tangle ticks down each turn.
    let muscle = foe.muscle;
    for (let i = 0; i < offset; i++) {
      const prior = moves[(foe.moveIdx + i) % moves.length];
      if (prior.k === 'buff') muscle += prior.m;
    }
    let d = Math.max(3, mv.d - 2) + muscle;
    if (Math.max(0, foe.tangle - offset) > 0) d = Math.floor(d * 0.75);
    return { ...mv, label: `⚔ ${d}${mv.hits > 1 ? '×' + mv.hits : ''}`, dmg: d };
  }
  if (mv.k === 'guard') return { ...mv, label: `⛨ Block ${mv.b}` };
  if (mv.k === 'buff') return { ...mv, label: `⬆ Muscle +${mv.m}` };
  if (mv.k === 'debuff') return { ...mv, label: mv.tangle ? `≋ Tangle ${mv.tangle}` : `⬢ Stamp ${mv.stamp}` };
  if (mv.k === 'junk') return { ...mv, label: `✕ Junk ×${mv.n}` };
  return { ...mv, label: '‼ CHARGING…' };
}
// Total damage living foes will deal when the turn ends, before Block.
// Lets the UI warn the courier how much is actually getting through.
export function incomingDamage(run) {
  if (!run.combat) return 0;
  return run.combat.foes
    .filter(foe => foe.hp > 0)
    .reduce((sum, foe) => {
      const mv = intentOf(foe);
      return sum + (mv.k === 'hit' ? mv.dmg * (mv.hits || 1) : 0);
    }, 0);
}

export function startCombat(run, kind) {
  const rng = run.rng, d = DISTRICTS[run.district];
  let foeIds;
  if (kind === 'boss') foeIds = [d.boss];
  else if (kind === 'elite') foeIds = [d.elite];
  else {
    const n = run.district === 0 ? (rng() < 0.3 ? 2 : 1) : run.district === 1 ? ri(rng, 1, 2) : 2;
    foeIds = Array.from({ length: n }, () => d.foes[ri(rng, 0, d.foes.length - 1)]);
  }
  const c = {
    kind, foes: foeIds.map(id => foeInstance(rng, id, run.district)),
    draw: shuffle(rng, run.deck.map(card => ({ ...card, held: 0 }))),
    hand: [], discard: [], exhaust: [], energy: 3, maxEnergy: 3, block: 0,
    muscle: 0, plated: 0, sortPower: 0, stamp: 0, tangle: 0, turn: 0, over: false, won: false,
  };
  for (const rid of run.relics) {
    const h = RELICS[rid].hook;
    if (h.startBlock) c.block += h.startBlock;
    if (h.startMuscle) c.muscle += h.startMuscle;
    if (h.startPlated) c.plated += h.startPlated;
    if (h.energy) c.maxEnergy += h.energy;
    if (h.foeTangle) c.foes.forEach(f => f.tangle += h.foeTangle);
  }
  run.combat = c;
  run.screen = 'combat';
  beginTurn(run, true);
  log(run, `${c.foes.map(f => f.name).join(' + ')} blocks the route!`);
}
export function log(run, msg) { run.log.unshift(msg); run.log = run.log.slice(0, 6); }

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) { c.draw = shuffle(run.rng, c.discard); c.discard = []; }
    if (!c.draw.length) break;
    if (c.hand.length >= 10) { c.discard.push(c.draw.pop()); continue; }
    c.hand.push(c.draw.pop());
  }
}
function beginTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.energy = c.maxEnergy;
  if (!first) c.block = 0;
  if (c.plated) c.block += c.plated;
  let draw = 5 + c.sortPower;
  if (first) for (const rid of run.relics) {
    const h = RELICS[rid].hook;
    if (h.firstEnergy) c.energy += h.firstEnergy;
    if (h.firstDraw) draw += h.firstDraw;
  }
  drawCards(run, draw);
}
export function cardDef(card) { return CARDS[card.id]; }
export function cardCost(card) { return Math.max(0, CARDS[card.id].cost - (card.up ? 0 : 0)); }
export function expressBonus(run, card) {
  if (!CARDS[card.id].fx.express) return 0;
  const per = (card.id === 'overnight' ? 3 : 2) + (run.relics.includes('stampalbum') ? 1 : 0);
  return per * card.held;
}
function hitFoe(run, foe, raw) {
  const c = run.combat;
  let d = raw + c.muscle;
  if (c.tangle > 0) d = Math.floor(d * 0.75);
  if (foe.stamp > 0) d = Math.floor(d * 1.5);
  const blocked = Math.min(foe.block, d);
  foe.block -= blocked; d -= blocked;
  foe.hp -= d; foe.flash = Date.now();
  log(run, `${foe.name} takes ${d}${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (foe.hp <= 0) log(run, `${foe.name} is delivered… to the bin.`);
}
export function playCard(run, uidCard, targetIdx = 0) {
  const c = run.combat;
  const i = c.hand.findIndex(x => x.uid === uidCard);
  if (i < 0 || c.over) return false;
  const card = c.hand[i], def = CARDS[card.id], fx = def.fx;
  if (def.type === 'Status' || c.energy < cardCost(card)) return false;
  c.energy -= cardCost(card);
  c.hand.splice(i, 1);
  const alive = c.foes.filter(f => f.hp > 0);
  const target = alive[Math.min(targetIdx, alive.length - 1)] || c.foes[0];
  const up = card.up ? 3 : 0;
  if (fx.dmg) {
    const dmg = fx.dmg + up + expressBonus(run, card);
    const targets = fx.aoe ? alive : [target];
    for (const t of targets) for (let h = 0; h < (fx.hits || 1); h++) if (t.hp > 0) hitFoe(run, t, dmg);
  }
  if (fx.block) c.block += fx.block + up;
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.energy) c.energy += fx.energy;
  if (fx.muscle) c.muscle += fx.muscle;
  if (fx.plated) c.plated += fx.plated;
  if (fx.sortPower) c.sortPower += fx.sortPower;
  if (fx.mend) run.hp = Math.min(run.maxHp, run.hp + fx.mend + up);
  if (fx.gold) run.gold += fx.gold;
  const stampBonus = run.relics.includes('inkpot') ? 1 : 0;
  if (fx.stamp) (fx.aoe ? alive : [target]).forEach(t => t.stamp += fx.stamp + stampBonus);
  if (fx.tangle) target.tangle += fx.tangle;
  log(run, `Played ${def.name}${card.up ? '+' : ''}.`);
  if (fx.exhaust || def.type === 'Power') c.exhaust.push(card); else c.discard.push(card);
  checkCombatEnd(run);
  return true;
}
function hurtCourier(run, raw) {
  const c = run.combat;
  let d = raw;
  if (c.stamp > 0) d = Math.floor(d * 1.5);
  const blocked = Math.min(c.block, d);
  c.block -= blocked; d -= blocked;
  run.hp -= d;
  log(run, `Courier takes ${d}${blocked ? ` (${blocked} blocked)` : ''}.`);
}
export function endTurn(run) {
  const c = run.combat;
  if (c.over) return;
  // hand: retain stays, express ages, fragile breaks, the rest discards
  const keep = [];
  for (const card of c.hand) {
    const fx = CARDS[card.id].fx;
    if (fx.retain) { keep.push(card); continue; }
    if (fx.express) { card.held++; keep.push(card); continue; }
    if (fx.fragile) { c.exhaust.push(card); log(run, `${CARDS[card.id].name} shattered in the satchel!`); continue; }
    c.discard.push(card);
  }
  c.hand = keep;
  for (const foe of c.foes) {
    if (foe.hp <= 0) continue;
    foe.block = 0;
    const mv = intentOf(foe);
    if (mv.k === 'hit') for (let h = 0; h < (mv.hits || 1); h++) hurtCourier(run, mv.dmg);
    else if (mv.k === 'guard') foe.block += mv.b;
    else if (mv.k === 'buff') foe.muscle += mv.m;
    else if (mv.k === 'debuff') { if (mv.tangle) c.tangle += mv.tangle; if (mv.stamp) c.stamp += mv.stamp; }
    else if (mv.k === 'junk') for (let n = 0; n < mv.n; n++) c.draw.splice(ri(run.rng, 0, c.draw.length), 0, mkCard('junkmail'));
    foe.moveIdx++;
    if (foe.stamp > 0) foe.stamp--;
    if (foe.tangle > 0) foe.tangle--;
    if (run.hp <= 0) break;
  }
  if (c.stamp > 0) c.stamp--;
  if (c.tangle > 0) c.tangle--;
  if (run.hp <= 0) { c.over = true; c.won = false; run.screen = 'gameover'; saveAlbum(run, false); return; }
  beginTurn(run);
}
function checkCombatEnd(run) {
  const c = run.combat;
  if (c.foes.every(f => f.hp <= 0)) {
    c.over = true; c.won = true; run.kills += c.foes.length;
    run.hp = Math.min(run.maxHp, run.hp + 3); // a breather between deliveries
    for (const rid of run.relics) if (RELICS[rid].hook.healAfter) run.hp = Math.min(run.maxHp, run.hp + RELICS[rid].hook.healAfter);
    const gold = (c.kind === 'boss' ? 90 : c.kind === 'elite' ? 55 : ri(run.rng, 18, 34))
      + (run.relics.includes('piggy') ? 15 : 0);
    run.gold += gold;
    run.reward = { gold, cards: draftCards(run), relic: (c.kind !== 'fight') ? randomRelic(run) : null, kind: c.kind };
    run.screen = 'reward';
  }
}
export function draftCards(run) {
  const pool = shuffle(run.rng, REWARD_POOL);
  const picks = [];
  for (const id of pool) {
    if (picks.length >= 3) break;
    if (CARDS[id].rarity === 'rare' && run.rng() > 0.35) continue;
    picks.push(id);
  }
  return picks;
}
export function randomRelic(run) {
  const left = Object.keys(RELICS).filter(id => !run.relics.includes(id));
  return left.length ? left[ri(run.rng, 0, left.length - 1)] : null;
}
export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  const h = RELICS[id].hook;
  if (h.maxHp) { run.maxHp += h.maxHp; if (h.maxHp > 0) run.hp += h.maxHp; run.hp = Math.min(run.hp, run.maxHp); }
}
export function makeShop(run) {
  run.shop = {
    cards: draftCards(run).map(id => ({ id, price: CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 90 : 55, sold: false })),
    relic: randomRelic(run), relicPrice: 160, relicSold: false,
    potion: { price: 50, sold: false }, removePrice: 75, removed: false,
  };
}
export function makeEvent(run) { run.event = EVENTS[ri(run.rng, 0, EVENTS.length - 1)]; }
export function applyEvent(run, fx) {
  if (fx === 'rare') { const rares = REWARD_POOL.filter(id => CARDS[id].rarity === 'rare'); run.deck.push(mkCard(rares[ri(run.rng, 0, rares.length - 1)])); }
  else if (fx === 'heal12') run.hp = Math.min(run.maxHp, run.hp + 12);
  else if (fx === 'heal6') run.hp = Math.min(run.maxHp, run.hp + 6);
  else if (fx === 'relic') gainRelic(run, randomRelic(run));
  else if (fx === 'upgrade') { const c = run.deck.find(x => !x.up); if (c) c.up = true; }
  else if (fx === 'wade') { run.hp -= 8; run.gold += 60; }
  else if (fx === 'telegrams') { run.deck.push(mkCard('telegram'), mkCard('telegram')); }
  if (run.hp <= 0) { run.screen = 'gameover'; saveAlbum(run, false); }
}
export function advanceAfterNode(run) {
  const node = nodeById(run.map, run.map.current);
  if (node) node.done = true;
  if (node && node.kind === 'boss') {
    if (run.district >= 2) { run.screen = 'victory'; saveAlbum(run, true); return; }
    run.district++;
    run.map = genMap(run.rng, run.district);
    run.hp = Math.min(run.maxHp, run.hp + 18);
    log(run, `Route complete! Entering ${DISTRICTS[run.district].name}.`);
  }
  run.screen = 'map';
}
export function usePotion(run) {
  const c = run.combat;
  if (!run.potions.length || !c || c.over) return;
  run.potions.pop();
  run.hp = Math.min(run.maxHp, run.hp + 16);
  c.block += 8;
  log(run, 'Drank a Courier Tonic: heal 16, +8 Block.');
}
