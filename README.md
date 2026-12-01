# VOID HARVEST — Salvage Run

An original top-down arcade shooter for the make.fun competition
**best-arcade-game-20261201-2000** — "Make the best arcade game".

![VOID HARVEST gameplay](screenshots/1-cover.jpg)

Blast drones, weavers and asteroids, grab the salvage shards they drop, chain
pickups into combo multipliers up to x8, and survive wave after wave. Every
fifth wave brings an elite. Power-ups: SPREAD shot, RAPID fire, SHIELD, and a
rare +1 LIFE from wave 3 on.

## Play

- **Move:** WASD or arrow keys
- **Aim:** mouse
- **Fire:** hold click or Space
- **Pause:** P or Esc
- **Mute:** M

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network, no libraries, no external assets — the
game is plain static files, all art drawn procedurally on canvas, all sound
synthesized with WebAudio.

## Build / validate

```sh
node --test tests/selftest.mjs   # logic tests: RNG, waves, score/combo, game over
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/game, out/screenshots, out/dossier.json
```

Screenshots in `screenshots/` are fixed renders of the game (seeded scenes:
cover, title, wave-clear, game over), so the entrypoint writes byte-identical
output on every run.

## License

MIT — see [LICENSE](LICENSE).
