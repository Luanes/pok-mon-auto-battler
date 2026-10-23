# Pokémon Auto-Battler (TFT-style) — Plan

## What you get
- A lobby: sign in, create a room, share a code, friends join (2–8 players).
- Each round: shop of 5 Pokémon, buy with gold, place them on your half of a tilted hex board, bench for extras.
- Auto-battles against another player's board; losers take damage, last trainer standing wins.
- Economy: gold per round, interest, win/loss streaks, reroll (2g), buy XP (4g), levels raise team size.
- Merging: 3 copies = 2-star, 3 two-stars = 3-star (stronger).
- Type synergies (Fire, Water, Grass, Electric, Psychic, Dragon, etc.) with bonuses at 2/4/6 units.
- Real Pokémon sprites loaded from the public PokeAPI sprite set (fine for a personal project; can't be sold).

## Build order
1. Single-player core against computer boards: shop, bench, board, combat, economy, merging, synergies. Playable and testable by itself.
2. Tilted 2.5D board with sprites, attack animations, health/mana bars.
3. Lovable Cloud: sign-in, rooms with join codes, live sync of each player's board between rounds.
4. Online rounds: random pairings each round, battles replayed identically on both screens from a shared seed.

## Technical details
- Lovable Cloud for accounts, rooms, and realtime channels.
- Combat is a deterministic simulation (seeded random) so both players see the same fight without streaming every frame; only boards are sent at round start.
- Game rules (gold, costs, odds, merge, synergy thresholds) live in one rules module with unit tests.
- Board rendered with React Three Fiber, sprites as billboards on a hex grid.
- Room host's client runs the round timer; results confirmed by both players.

## Limits
- Casual multiplayer; not cheat-proof like a competitive server would be.
- Starting roster around 40 Pokémon across 5 cost tiers, expandable later.
