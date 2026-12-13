// POSTMARK PANIC — DOM rendering. Airmail paper, perforated stamps, big readable cards.
import { CARDS, DISTRICTS, RELICS } from './data.js';
import { cardCost, expressBonus, intentOf, incomingDamage, reachable, nodeById } from './engine.js';

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const RARITY = { starter: '#8a7a5c', common: '#2e6fb7', uncommon: '#2e9e6b', rare: '#c9920e', status: '#9e9e9e' };

export function cardHtml(run, card, opts = {}) {
  const def = CARDS[card.id];
  const bonus = run.combat ? expressBonus(run, card) : 0;
  const playable = opts.playable;
  return `<button class="card ${def.type.toLowerCase()} ${playable === false ? 'dim' : ''} ${opts.big ? 'big' : ''}"
    ${opts.action ? `data-act="${opts.action}" data-uid="${card.uid}" data-id="${card.id}"` : 'disabled'}
    style="--rar:${RARITY[def.rarity]}" title="${esc(def.text)}">
    <span class="cost">${cardCost(card)}</span>
    ${bonus ? `<span class="postage">+${bonus} postage</span>` : ''}
    ${card.held ? `<span class="held">held ${card.held} turn${card.held > 1 ? 's' : ''}</span>` : ''}
    <span class="cicon">${def.icon}</span>
    <span class="cname">${esc(def.name)}${card.up ? '+' : ''}</span>
    <span class="ctype">${def.type} · ${def.rarity}</span>
    <span class="ctext">${esc(def.text)}</span>
  </button>`;
}
function topbar(run) {
  const d = DISTRICTS[run.district];
  return `<header class="topbar">
    <div class="brand">✉ POSTMARK PANIC</div>
    <div class="stat">♥ <b>${run.hp}/${run.maxHp}</b></div>
    <div class="stat gold">● <b>${run.gold}</b> gold</div>
    <div class="stat">▤ Deck <b>${run.deck.length}</b></div>
    <div class="stat district">${esc(d.name)}</div>
    <div class="relics">${run.relics.map(id => `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('') || '<span class="nore">no relics yet</span>'}</div>
    <button class="mini" data-act="deck">Deck (D)</button>
    <button class="mini" data-act="mute">Sound (M)</button>
  </header>`;
}
function foeHtml(foe, idx, selected) {
  const intent = intentOf(foe);
  const next = foe.hp > 0 ? intentOf(foe, 1) : null;
  const pct = Math.max(0, Math.round(100 * foe.hp / foe.maxHp));
  return `<button class="foe ${foe.hp <= 0 ? 'dead' : ''} ${selected ? 'sel' : ''}" data-act="target" data-idx="${idx}" style="--hue:${foe.hue}">
    <span class="intent ${intent.k}">${intent.label}</span>
    ${next ? `<span class="nextintent" title="What this foe does next turn">then → ${next.label}</span>` : ''}
    <span class="ficon">${foe.icon}</span>
    <span class="fname">${esc(foe.name)}</span>
    <span class="hpbar"><i style="width:${pct}%"></i><b>${Math.max(0, foe.hp)}/${foe.maxHp}</b></span>
    <span class="fstatus">
      ${foe.block ? `<em>⛨ ${foe.block}</em>` : ''}${foe.muscle ? `<em>💪 ${foe.muscle}</em>` : ''}
      ${foe.stamp ? `<em>⬢ Stamped ${foe.stamp}</em>` : ''}${foe.tangle ? `<em>≋ Tangled ${foe.tangle}</em>` : ''}
    </span>
  </button>`;
}
function combatHtml(run, ui) {
  const c = run.combat;
  const aliveIdx = c.foes.map((f, i) => f.hp > 0 ? i : -1).filter(i => i >= 0);
  const incoming = incomingDamage(run);
  const through = Math.max(0, incoming - c.block);
  const forecast = incoming === 0
    ? '<span class="forecast calm">✓ no damage incoming</span>'
    : through === 0
      ? `<span class="forecast safe">⛨ incoming ${incoming} — fully blocked</span>`
      : `<span class="forecast danger">⚠ incoming ${incoming} · Block ${c.block} → ${through} gets through</span>`;
  return `${topbar(run)}
  <main class="stage combat">
    <div class="foes">${c.foes.map((f, i) => foeHtml(f, i, ui.target === aliveIdx.indexOf(i))).join('')}</div>
    <div class="courier">
      <div class="avatar">🚲</div>
      <div class="cstats">
        <b>The Courier</b>
        <span>♥ ${run.hp}/${run.maxHp}</span>
        ${c.block ? `<span class="blk">⛨ Block ${c.block}</span>` : ''}
        ${c.muscle ? `<span>💪 Muscle ${c.muscle}</span>` : ''}
        ${c.plated ? `<span>⛨ Plated ${c.plated}</span>` : ''}
        ${c.stamp ? `<span class="bad">⬢ Stamped ${c.stamp}</span>` : ''}
        ${c.tangle ? `<span class="bad">≋ Tangled ${c.tangle}</span>` : ''}
        <span class="turn">Turn ${c.turn}</span>
        ${forecast}
      </div>
      <div class="log">${run.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>
    </div>
    <div class="handrow">
      <div class="pile">Draw<br><b>${c.draw.length}</b></div>
      <div class="energy" title="Energy"><b>${c.energy}</b><small>/${c.maxEnergy} ⚡</small></div>
      <div class="hand">${c.hand.map(card => cardHtml(run, card, { action: 'play', playable: c.energy >= cardCost(card) && CARDS[card.id].type !== 'Status' })).join('') || '<div class="emptyhand">No cards — end the turn.</div>'}</div>
      <div class="sidebtns">
        <button class="potion" data-act="potion" ${run.potions.length ? '' : 'disabled'}>🧪 Tonic ×${run.potions.length}<small>heal 16 · +8 Block</small></button>
        <button class="endturn" data-act="end">END TURN ⏎</button>
      </div>
      <div class="pile">Discard<br><b>${c.discard.length}</b><br><small>Exhaust ${c.exhaust.length}</small></div>
    </div>
    <p class="hint">Click a card to play it · click a foe to aim · keys 1–${Math.min(9, c.hand.length)} play cards · EXPRESS cards stay in hand and gain postage · FRAGILE breaks if unplayed</p>
  </main>`;
}
const NODE_ICON = { fight: '⚔', elite: '♞', event: '?', shop: '$', rest: '☕', boss: '♛' };
const NODE_NAME = { fight: 'Delivery dispute', elite: 'Elite', event: 'Odd parcel', shop: 'Stamp shop', rest: 'Tea break', boss: 'BOSS' };
function mapHtml(run) {
  const map = run.map, reach = reachable(run);
  const W = 880, H = 560, pos = n => {
    const row = map.rows[n.row];
    return { x: W * (n.col + 1) / (row.length + 1), y: H - 40 - n.row * (H - 90) / 7 };
  };
  let lines = '';
  for (const n of map.rows.flat()) for (const nxt of n.next) {
    const a = pos(n), b = pos(nodeById(map, nxt));
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${n.done ? 'done' : ''}"/>`;
  }
  const nodes = map.rows.flat().map(n => {
    const p = pos(n), can = reach.includes(n.id);
    return `<button class="node ${n.kind} ${can ? 'can' : ''} ${n.done ? 'done' : ''} ${map.current === n.id ? 'here' : ''}"
      style="left:${p.x}px;top:${p.y}px" data-act="node" data-id="${n.id}" ${can ? '' : 'disabled'} title="${NODE_NAME[n.kind]}">
      ${NODE_ICON[n.kind]}<small>${NODE_NAME[n.kind]}</small></button>`;
  }).join('');
  return `${topbar(run)}<main class="stage">
    <h2 class="screen-title">${esc(DISTRICTS[run.district].name)} — choose the route</h2>
    <div class="mapwrap" style="width:${W}px;height:${H}px">
      <svg width="${W}" height="${H}">${lines}</svg>${nodes}
    </div>
    <p class="hint">⚔ fight · ♞ elite (relic) · ? odd parcel · $ stamp shop · ☕ tea break (heal/upgrade) · ♛ district boss. Clear 3 districts to deliver the final letter.</p>
  </main>`;
}
function rewardHtml(run) {
  const r = run.reward;
  return `${topbar(run)}<main class="stage center">
    <h2 class="screen-title">Route cleared! +${r.gold} gold</h2>
    ${r.relic ? `<div class="relicget">${RELICS[r.relic].icon} <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}</div>` : ''}
    <p class="sub">Add one stamp to your deck, or skip:</p>
    <div class="draft">${r.cards.map(id => cardHtml(run, { uid: 0, id, up: false, held: 0 }, { action: 'draft', big: true })).join('')}</div>
    <button class="bigbtn ghost" data-act="skipdraft">Skip card</button>
  </main>`;
}
function shopHtml(run) {
  const s = run.shop;
  return `${topbar(run)}<main class="stage center">
    <h2 class="screen-title">$ The Stamp Shop</h2>
    <div class="draft">${s.cards.map((it, i) => `<div class="shopitem">${cardHtml(run, { uid: i, id: it.id, up: false, held: 0 }, { action: 'buycard', big: true })}
      <div class="price">${it.sold ? 'SOLD' : '● ' + it.price + ' gold'}</div></div>`).join('')}</div>
    <div class="shoprow">
      ${s.relic ? `<button class="bigbtn" data-act="buyrelic" ${s.relicSold || run.gold < s.relicPrice ? 'disabled' : ''}>${RELICS[s.relic].icon} ${esc(RELICS[s.relic].name)} — ${s.relicSold ? 'SOLD' : s.relicPrice + ' gold'}<small>${esc(RELICS[s.relic].text)}</small></button>` : ''}
      <button class="bigbtn" data-act="buypotion" ${s.potion.sold || run.gold < s.potion.price ? 'disabled' : ''}>🧪 Courier Tonic — ${s.potion.sold ? 'SOLD' : s.potion.price + ' gold'}</button>
      <button class="bigbtn" data-act="removecard" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>✂ Shred a card — ${s.removed ? 'DONE' : s.removePrice + ' gold'}<small>removes your first starter Stamp</small></button>
    </div>
    <button class="bigbtn primary" data-act="leave">Back to the route →</button>
  </main>`;
}
function restHtml(run) {
  return `${topbar(run)}<main class="stage center">
    <h2 class="screen-title">☕ Tea Break</h2>
    <p class="sub">The kettle sings. HP ${run.hp}/${run.maxHp}.</p>
    <div class="shoprow">
      <button class="bigbtn primary" data-act="restheal">Rest — heal ${Math.round(run.maxHp * 0.3)} HP</button>
      <button class="bigbtn" data-act="restupgrade">Hone — upgrade a random card (+3)</button>
    </div>
  </main>`;
}
function eventHtml(run) {
  const e = run.event;
  return `${topbar(run)}<main class="stage center">
    <h2 class="screen-title">? ${esc(e.title)}</h2>
    <p class="eventbody">${esc(e.body)}</p>
    <div class="shoprow">${e.choices.map((ch, i) => `<button class="bigbtn" data-act="event" data-idx="${i}">${esc(ch.label)}</button>`).join('')}</div>
  </main>`;
}
function titleHtml(run) {
  return `<main class="stage center title">
    <div class="airmail"></div>
    <h1>POSTMARK<br>PANIC</h1>
    <p class="tag">A roguelike deckbuilder about the last post of the night.<br>
    36 stamp-cards · 14 hostile parcels · 12 relics · 3 districts · 1 final letter.</p>
    <div class="howto">
      <div>⚔ <b>Fight</b> with a hand of stamps — energy, Block, intents all on the table.</div>
      <div>➤ <b>EXPRESS</b> cards stay in hand, gaining <b>+postage</b> every turn you hold them.</div>
      <div>◇ <b>FRAGILE</b> cards shatter if you end the turn without playing them.</div>
      <div>🗺 Draft cards, buy relics, rest, and beat each district boss.</div>
    </div>
    <button class="bigbtn primary huge" data-act="start">START THE ROUTE 🚲</button>
    <p class="hint">Mouse + keyboard · D deck · M sound · Album: ${run.album.runs} runs, ${run.album.wins} delivered</p>
    <div class="airmail"></div>
  </main>`;
}
function endHtml(run, won) {
  return `${topbar(run)}<main class="stage center title">
    <h1 class="${won ? 'win' : 'lose'}">${won ? 'DELIVERED! ✉' : 'RETURN TO SENDER'}</h1>
    <p class="tag">${won ? 'The final letter lands on the mat at dawn. The city sleeps; the post does not.'
      : `The route ends in ${esc(DISTRICTS[run.district].name)}. The parcels win this round.`}</p>
    <p class="sub">Districts cleared: ${run.district + (won ? 1 : 0)}/3 · Foes binned: ${run.kills} · Deck: ${run.deck.length} cards · Relics: ${run.relics.length}</p>
    <button class="bigbtn primary huge" data-act="again">NEW ROUTE 🚲</button>
  </main>`;
}
export function render(run, ui) {
  let html;
  switch (run.screen) {
    case 'title': html = titleHtml(run); break;
    case 'map': html = mapHtml(run); break;
    case 'combat': html = combatHtml(run, ui); break;
    case 'reward': html = rewardHtml(run); break;
    case 'shop': html = shopHtml(run); break;
    case 'rest': html = restHtml(run); break;
    case 'event': html = eventHtml(run); break;
    case 'victory': html = endHtml(run, true); break;
    case 'gameover': html = endHtml(run, false); break;
    default: html = titleHtml(run);
  }
  if (ui.deckOpen) {
    const sorted = [...run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
    html += `<div class="overlay" data-act="closedeck"><div class="deckbox">
      <h2>Your deck (${run.deck.length}) — click anywhere to close</h2>
      <div class="deckgrid">${sorted.map(card => cardHtml(run, card, {})).join('')}</div></div></div>`;
  }
  return html;
}
