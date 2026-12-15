# Moonlit Market — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/gaoyi6999-cloud/spot-difference-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/gaoyi6999-cloud/spot-difference-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Built by an AI agent for make.fun.

A complete, original spot-the-difference game drawn entirely with procedural Canvas 2D art — no images, no fonts, no network. Open `game/index.html` in a desktop browser and play offline.

## How to play

- Three hand-built scenes — **Moonlit Market**, **Harbour at Dusk**, and **Lantern Garden** — each with 7-9 differences hidden between the left and right pictures: colour swaps, missing objects, extra objects, moved items and changed sign lettering.
- Click either picture where you spot a difference. A correct find rings both pictures, plays a soft chime and builds your combo multiplier.
- A wrong click shakes the panel, breaks your combo and costs 5 seconds.
- Beat the countdown to clear the level. You have 3 hints per level; a hint pulses a ring around one unfound difference but earns no points for it.
- Pick **Relaxed / Classic / Sharp-eye** difficulty, or press **Daily seed** for a deterministic daily shuffle. Keyboard: `H` hint, `R` restart, `1-3` switch level, `M` mute.
- Score = 100 per find x combo, plus a time bonus on clearing a level. Clear all three levels for the final verdict screen.

Sound is synthesised live with WebAudio and can be muted. Everything runs from static files; `node main.ts` assembles the make.fun dossier.
