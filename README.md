# POSTMARK PANIC

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wizzy-bounty/postmark-panic/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wizzy-bounty/postmark-panic/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about the last post of the night. You are the courier;
the parcels have unionised, the sorting machine has opinions, and the final
letter must reach the Central Post Office by dawn.

**36 stamp-cards · 14 hostile parcels · 12 relics · 3 districts · 1 final letter.**

## The twist

- **EXPRESS** cards stay in your hand at end of turn and gain **+postage**
  (extra damage) for every turn you hold them. Patience is a weapon.
- **FRAGILE** cards hit like a dropped crate — but shatter (Exhaust) if you
  end the turn without playing them.
- **Stamped** foes take +50% damage; **Tangled** foes hit 25% softer.
  Junk-Mail Spammers shuffle clutter into your draw pile.

## The run

Branching route map per district: delivery disputes, elites (relics), odd
parcels (events), the stamp shop, tea breaks (heal or upgrade), and a district
boss — Madame Misaddress, The Undeliverable, and finally the Postmaster
General. Draft a card after every fight, build around Express or Fragile,
and keep the album (runs/wins, saved locally) growing.

## Play

Static files, no build, no network. Serve the folder and open the game:

```sh
node serve.ts        # http://localhost:8080
```

Mouse + keyboard: click cards to play, click a foe to aim, keys 1–9 play
cards, Enter ends the turn, D shows the deck, M mutes the synth sounds
(stamp thumps and a bicycle bell, all WebAudio, no assets).

## Layout

- `game/index.html` — page + airmail styling
- `game/src/data.js` — cards, foes, relics, events
- `game/src/engine.js` — run state, map generation, combat
- `game/src/render.js` — DOM rendering (perforated-stamp cards)
- `game/src/main.js` — input wiring and screen flow
- `game/src/audio.js` — WebAudio synth
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes the dossier)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed.
