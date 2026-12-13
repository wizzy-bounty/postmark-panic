// POSTMARK PANIC — input wiring and screen flow.
import { newRun, startCombat, playCard, endTurn, usePotion, reachable, nodeById,
         advanceAfterNode, makeShop, makeEvent, applyEvent, gainRelic, mkCard, log } from './engine.js';
import { render } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { FOES } from './data.js';

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || String(Date.now() % 100000), 10);
let run = newRun(seed);
const ui = { target: 0, deckOpen: false };
const app = document.getElementById('app');

function draw() { app.innerHTML = render(run, ui); }
function enterNode(id) {
  if (!reachable(run).includes(id)) return;
  run.map.current = id;
  const node = nodeById(run.map, id);
  ui.target = 0;
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') { startCombat(run, node.kind); sfx.bell(); }
  else if (node.kind === 'shop') { makeShop(run); run.screen = 'shop'; }
  else if (node.kind === 'rest') run.screen = 'rest';
  else if (node.kind === 'event') { makeEvent(run); run.screen = 'event'; }
  draw();
}
function finishReward(cardId) {
  if (cardId) run.deck.push(mkCard(cardId));
  if (run.reward && run.reward.relic) gainRelic(run, run.reward.relic);
  run.reward = null;
  advanceAfterNode(run);
  draw();
}
const actions = {
  start() { run.screen = 'map'; sfx.bell(); draw(); },
  again() { run = newRun(Date.now() % 100000); run.screen = 'map'; draw(); },
  node(el) { enterNode(el.dataset.id); },
  target(el) {
    const alive = run.combat.foes.map((f, i) => f.hp > 0 ? i : -1).filter(i => i >= 0);
    ui.target = Math.max(0, alive.indexOf(parseInt(el.dataset.idx, 10)));
    draw();
  },
  play(el) {
    if (playCard(run, parseInt(el.dataset.uid, 10), ui.target)) { sfx.play(); setTimeout(() => sfx.hit(), 60); }
    draw();
  },
  end() { const hp = run.hp; endTurn(run); if (run.hp < hp) sfx.hurt(); draw(); },
  potion() { usePotion(run); sfx.coin(); draw(); },
  draft(el) { finishReward(el.dataset.id); sfx.coin(); },
  skipdraft() { finishReward(null); },
  buycard(el) {
    const it = run.shop.cards[parseInt(el.dataset.uid, 10)];
    if (it && !it.sold && run.gold >= it.price) { run.gold -= it.price; it.sold = true; run.deck.push(mkCard(it.id)); sfx.coin(); }
    draw();
  },
  buyrelic() {
    const s = run.shop;
    if (s.relic && !s.relicSold && run.gold >= s.relicPrice) { run.gold -= s.relicPrice; s.relicSold = true; gainRelic(run, s.relic); sfx.coin(); }
    draw();
  },
  buypotion() {
    const s = run.shop;
    if (!s.potion.sold && run.gold >= s.potion.price) { run.gold -= s.potion.price; s.potion.sold = true; run.potions.push('tonic'); sfx.coin(); }
    draw();
  },
  removecard() {
    const s = run.shop;
    if (!s.removed && run.gold >= s.removePrice) {
      const i = run.deck.findIndex(c => c.id === 'stamp');
      if (i >= 0) { run.deck.splice(i, 1); run.gold -= s.removePrice; s.removed = true; }
    }
    draw();
  },
  leave() { advanceAfterNode(run); draw(); },
  restheal() { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); advanceAfterNode(run); draw(); },
  restupgrade() {
    const plain = run.deck.filter(c => !c.up);
    if (plain.length) plain[Math.floor(run.rng() * plain.length)].up = true;
    advanceAfterNode(run); draw();
  },
  event(el) { applyEvent(run, run.event.choices[parseInt(el.dataset.idx, 10)].fx); if (run.screen !== 'gameover') advanceAfterNode(run); draw(); },
  deck() { ui.deckOpen = true; draw(); },
  closedeck() { ui.deckOpen = false; draw(); },
  mute() { setMuted(!isMuted()); draw(); },
};
app.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el);
});
document.addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') return actions.mute();
  if (e.key === 'd' || e.key === 'D') { ui.deckOpen = !ui.deckOpen; return draw(); }
  if (run.screen !== 'combat') return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return actions.end(); }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= run.combat.hand.length) {
    if (playCard(run, run.combat.hand[n - 1].uid, ui.target)) sfx.play();
    draw();
  }
});

// Screenshot staging (?shot=...): real game states, seeded mid-run.
const shot = params.get('shot');
if (shot) {
  run = newRun(20261213);
  run.district = shot === 'boss' ? 2 : 1;
  run.hp = 54; run.gold = 187;
  run.deck.push(mkCard('express'), mkCard('airmail'), mkCard('waxseal'), mkCard('fragile'), mkCard('telegram'), mkCard('bubblewrap'));
  gainRelic(run, 'brasskey'); gainRelic(run, 'stampalbum'); gainRelic(run, 'dogwhistle');
  if (shot === 'map') {
    run.map.rows[0][0].done = true; run.map.current = run.map.rows[0][0].id;
    run.screen = 'map';
  } else if (shot === 'reward') {
    run.reward = { gold: 64, cards: ['overnight', 'sortinghat', 'registered'], relic: 'goldenbell', kind: 'elite' };
    run.screen = 'reward';
  } else {
    run.map.current = run.map.rows[3][0].id;
    startCombat(run, shot === 'boss' ? 'boss' : 'fight');
    const c = run.combat;
    if (shot === 'combat') {
      const mk = (id, frac, moveIdx) => { const f = FOES[id]; const maxHp = f.hp[1] + 6;
        return { id, name: f.name, icon: f.icon, hue: f.hue, hp: Math.round(maxHp * frac), maxHp,
                 block: 0, muscle: 0, stamp: 0, tangle: 1, moveIdx, flash: 0 }; };
      c.foes = [mk('sorter', 0.78, 0), mk('spammer', 0.62, 1)];
      c.foes[0].stamp = 2;
    }
    c.turn = 3; c.block = 9; c.muscle = 2;
    c.foes.forEach((f, i) => { f.hp = Math.round(f.maxHp * (i ? 0.62 : 0.78)); });
    const express = c.hand.find(card => card.id === 'express') || mkCard('express');
    express.held = 2;
    c.hand = [express, mkCard('fragile'), mkCard('satchel'), mkCard('double'), mkCard('telegram')];
    c.hand[4].held = 1;
    c.energy = 3;
    run.log = [];
    log(run, 'Express Letter is gathering postage…');
    log(run, 'Rogue Sorting Machine stamps the route.');
    run.screen = 'combat';
  }
}
draw();
