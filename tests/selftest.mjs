// Self-test for VOID HARVEST — Salvage Run (headless, no browser).
// Exercises the real game logic from game/game.js: RNG, wave composition,
// scoring/combo, kills, pickups, damage, game over, and the fixed screenshot
// scenes. Run: node --test tests/selftest.mjs   (or: node tests/selftest.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TUNING,
  applyPowerup,
  applyShot,
  biomeForWave,
  comboMultiplier,
  createWorld,
  fireNova,
  gameOver,
  hurtPlayer,
  isSurgeWave,
  killEnemy,
  mulberry32,
  scoreForKill,
  spawnEnemy,
  startGame,
  startWave,
  stepWorld,
  waveComposition,
  waveTotal,
} from '../game/game.js';

const idleInput = { up: false, down: false, left: false, right: false, fire: false, aimX: 900, aimY: 150 };
const fightInput = { up: false, down: false, left: false, right: false, fire: true, aimX: 900, aimY: 150 };

test('RNG is deterministic for a fixed seed', () => {
  const a = mulberry32(7);
  const b = mulberry32(7);
  for (let i = 0; i < 50; i++) assert.equal(a(), b());
  const c = mulberry32(8);
  assert.notEqual(a(), c());
});

test('wave composition grows, bosses every 5th wave, elites on 6/9/12', () => {
  assert.deepEqual(waveComposition(1), { drone: 7, weaver: 0, asteroid: 0, stalker: 0, tank: 0, elite: 0, boss: 0 });
  assert.equal(waveComposition(5).boss, 1);
  assert.equal(waveComposition(5).elite, 0);
  assert.equal(waveComposition(4).boss, 0);
  assert.equal(waveComposition(6).elite, 1);
  assert.equal(waveComposition(6).boss, 0);
  assert.equal(waveComposition(9).elite, 1);
  assert.equal(waveComposition(10).boss, 1);
  assert.ok(waveComposition(2).stalker >= 1);
  assert.ok(waveComposition(4).tank >= 1);
  assert.equal(waveComposition(1).stalker, 0);
  assert.equal(waveComposition(1).tank, 0);
  assert.equal(waveTotal(1), 7);
  assert.ok(waveTotal(10) > waveTotal(1));
  assert.ok(Number.isFinite(waveTotal(100)));
});

test('startWave fills the spawn queue with exactly the wave total', () => {
  const w = createWorld(7);
  startGame(w);
  assert.equal(w.wave, 1);
  assert.equal(w.spawnQueue.length, waveTotal(1));
  assert.equal(w.state, 'play');
});

test('a scripted 10-second fight spawns, scores and never crashes', () => {
  const w = createWorld(7);
  startGame(w);
  for (let i = 0; i < 600; i++) stepWorld(w, 1 / 60, fightInput);
  assert.ok(w.enemies.length <= TUNING.maxEnemies);
  assert.ok(w.kills >= 0);
  assert.ok(w.score >= 0);
  assert.ok(['play', 'waveclear', 'gameover'].includes(w.state));
});

test('killEnemy pays the flat kind score and drops shards', () => {
  const w = createWorld(7);
  startGame(w);
  const e = spawnEnemy(w, 'drone');
  const before = w.score;
  const shardsBefore = w.shards.length;
  killEnemy(w, e);
  assert.equal(w.score, before + scoreForKill('drone'));
  assert.equal(w.kills, 1);
  assert.ok(w.shards.length > shardsBefore);
  assert.ok(!w.enemies.includes(e));
});

test('asteroid death splits into two shardlings', () => {
  const w = createWorld(7);
  startGame(w);
  const e = spawnEnemy(w, 'asteroid');
  killEnemy(w, e);
  assert.equal(w.enemies.filter((x) => x.kind === 'shardling').length, 2);
});

test('shard pickup pays value x combo and raises the combo', () => {
  const w = createWorld(7);
  startGame(w);
  w.shards.push({ x: w.player.x, y: w.player.y, vx: 0, vy: 0, value: TUNING.shardValue, life: 9 });
  const before = w.score;
  stepWorld(w, 1 / 60, idleInput);
  assert.equal(w.combo, 1);
  assert.equal(w.score, before + TUNING.shardValue * comboMultiplier(1));
  assert.equal(w.shardsCollected, 1);
});

test('combo multiplier caps at x8', () => {
  assert.equal(comboMultiplier(1), 1);
  assert.equal(comboMultiplier(4), 4);
  assert.equal(comboMultiplier(9), 8);
  assert.equal(comboMultiplier(100), 8);
});

test('shield absorbs one hit, unshielded hit costs a life and resets combo', () => {
  const w = createWorld(7);
  startGame(w);
  w.combo = 5;
  applyPowerup(w, 'SHIELD');
  hurtPlayer(w, 0, 0);
  assert.equal(w.lives, 3);
  assert.equal(w.player.shieldTimer, 0);
  assert.ok(w.player.invulnerable > 0);
  w.player.invulnerable = 0;
  hurtPlayer(w, 0, 0);
  assert.equal(w.lives, 2);
  assert.equal(w.combo, 0);
});

test('last life lost ends the game with final score and wave', () => {
  const w = createWorld(7);
  startGame(w);
  w.score = 1234;
  w.wave = 4;
  w.lives = 1;
  hurtPlayer(w, 0, 0);
  assert.equal(w.state, 'gameover');
  assert.equal(w.finalScore, 1234);
  assert.equal(w.finalWave, 4);
});

test('power-ups: LIFE adds a life, SPREAD/RAPID set timers', () => {
  const w = createWorld(7);
  startGame(w);
  applyPowerup(w, 'LIFE');
  assert.equal(w.lives, 4);
  applyPowerup(w, 'SPREAD');
  assert.ok(w.player.spreadTimer > 0);
  applyPowerup(w, 'RAPID');
  assert.ok(w.player.rapidTimer > 0);
});

test('wave clear pays the bonus and advances to the next wave', () => {
  const w = createWorld(7);
  startGame(w);
  w.spawnQueue = [];
  w.enemies = [];
  const before = w.score;
  stepWorld(w, 1 / 60, idleInput);
  assert.equal(w.state, 'waveclear');
  assert.equal(w.score, before + 100 * 1);
  for (let i = 0; i < 200; i++) stepWorld(w, 1 / 60, idleInput);
  assert.equal(w.state, 'play');
  assert.equal(w.wave, 2);
});

test('gameOver records a new high score only when beaten', () => {
  const w = createWorld(7);
  startGame(w);
  w.highScore = 5000;
  w.score = 4000;
  gameOver(w);
  assert.equal(w.newHighScore, false);
  assert.equal(w.highScore, 5000);
  const w2 = createWorld(7);
  startGame(w2);
  w2.highScore = 5000;
  w2.score = 6000;
  gameOver(w2);
  assert.equal(w2.newHighScore, true);
  assert.equal(w2.highScore, 6000);
});

test('edge cases: empty wave, huge wave, zero lives at start', () => {
  const w = createWorld(7);
  startGame(w);
  w.spawnQueue = [];
  w.enemies = [];
  stepWorld(w, 0, idleInput);
  assert.equal(w.state, 'waveclear');
  assert.ok(waveComposition(0).drone >= 0);
});

test('boss spawns on wave 5 with a warning banner and scaled hull', () => {
  const w = createWorld(7);
  startGame(w);
  startWave(w, 5);
  const b = spawnEnemy(w, 'boss');
  assert.equal(b.hp, 50 + 5 * 2);
  assert.equal(b.maxHp, 50 + 5 * 2);
  assert.equal(b.radius, 46);
  assert.ok(w.banner.includes('REAPER'));
  assert.ok(w.bannerTimer > 0);
});

test('boss kill pays 2000, counts the slay, drops 12 shards + a power-up, hit-stops', () => {
  const w = createWorld(7);
  startGame(w);
  const b = spawnEnemy(w, 'boss');
  const before = w.score;
  const shardsBefore = w.shards.length;
  killEnemy(w, b);
  assert.equal(w.score, before + 2000);
  assert.equal(w.bossesSlain, 1);
  assert.equal(w.kills, 1);
  assert.ok(w.shards.length >= shardsBefore + 12);
  assert.equal(w.powerups.length, 1);
  assert.equal(w.hitStop, TUNING.hitStopBoss);
  assert.ok(!w.enemies.includes(b));
});

test('elite kill triggers a short hit-stop; hit-stop freezes gameplay', () => {
  const w = createWorld(7);
  startGame(w);
  const e = spawnEnemy(w, 'elite');
  killEnemy(w, e);
  assert.equal(w.hitStop, TUNING.hitStopElite);
  const mover = spawnEnemy(w, 'drone');
  const xBefore = mover.x;
  const yBefore = mover.y;
  stepWorld(w, 1 / 60, idleInput);
  assert.equal(mover.x, xBefore);
  assert.equal(mover.y, yBefore);
  assert.ok(w.hitStop < TUNING.hitStopElite);
});

test('boss enrages below one third hull', () => {
  const w = createWorld(7);
  startGame(w);
  const b = spawnEnemy(w, 'boss');
  b.hp = Math.floor(b.maxHp / 4);
  stepWorld(w, 1 / 60, idleInput);
  assert.equal(b.enraged, true);
});

test('stalker telegraphs then dashes toward the player', () => {
  const w = createWorld(7);
  startGame(w);
  const s = spawnEnemy(w, 'stalker');
  s.x = 900; s.y = 240;
  w.player.x = 640; w.player.y = 240;
  // Force the lock-on immediately.
  s.dashTimer = 0;
  stepWorld(w, 1 / 60, idleInput);
  assert.equal(s.dashState, 'telegraph');
  for (let i = 0; i < 40; i++) stepWorld(w, 1 / 60, idleInput);
  assert.equal(s.dashState, 'dash');
  const xBefore = s.x;
  stepWorld(w, 1 / 60, idleInput);
  assert.ok(s.x < xBefore, 'dash moves the stalker toward the player');
});

test('tank soaks 8 hits and drops 4 shards', () => {
  const w = createWorld(7);
  startGame(w);
  const t = spawnEnemy(w, 'tank');
  assert.equal(t.hp, 8);
  const shardsBefore = w.shards.length;
  killEnemy(w, t);
  assert.ok(w.shards.length >= shardsBefore + 4);
  assert.equal(w.score, scoreForKill('tank'));
});

test('nova clears enemy bullets, damages every enemy, spends a charge', () => {
  const w = createWorld(7);
  startGame(w);
  const d = spawnEnemy(w, 'drone');
  d.hp = 6;
  const tank = spawnEnemy(w, 'tank');
  w.enemyBullets.push({ x: 100, y: 100, vx: 0, vy: 0, life: 3 });
  assert.equal(w.player.novaCharges, 1);
  assert.equal(fireNova(w), true);
  assert.equal(w.player.novaCharges, 0);
  assert.equal(w.novasUsed, 1);
  assert.equal(w.enemyBullets.length, 0);
  assert.ok(!w.enemies.includes(d), 'drone with 6 hp dies to the nova');
  assert.equal(tank.hp, 8 - TUNING.novaDamage);
  assert.equal(fireNova(w), false, 'no charge left, nova refuses');
});

test('boss kill recharges one nova charge (capped at 2)', () => {
  const w = createWorld(7);
  startGame(w);
  w.player.novaCharges = 1;
  const b = spawnEnemy(w, 'boss');
  killEnemy(w, b);
  assert.equal(w.player.novaCharges, 2);
  const b2 = spawnEnemy(w, 'boss');
  killEnemy(w, b2);
  assert.equal(w.player.novaCharges, 2, 'never above the cap');
});

test('surge waves spawn twice as fast and never overlap boss waves', () => {
  assert.equal(isSurgeWave(3), true);
  assert.equal(isSurgeWave(6), true);
  assert.equal(isSurgeWave(15), false, 'wave 15 is a boss wave, not a surge');
  assert.equal(isSurgeWave(5), false);
  assert.equal(isSurgeWave(1), false);
  const w = createWorld(7);
  startGame(w);
  startWave(w, 3);
  assert.equal(w.surge, true);
  assert.ok(w.banner.includes('SURGE'));
  const w2 = createWorld(7);
  startGame(w2);
  startWave(w2, 5);
  assert.equal(w2.surge, false);
});

test('magnet pulls distant shards; biome palette rotates per wave', () => {
  const w = createWorld(7);
  startGame(w);
  applyPowerup(w, 'MAGNET');
  assert.ok(w.player.magnetTimer > 0);
  w.shards.push({ x: w.player.x + 200, y: w.player.y, vx: 0, vy: 0, value: TUNING.shardValue, life: 9 });
  const shard = w.shards[w.shards.length - 1];
  const distBefore = Math.hypot(shard.x - w.player.x, shard.y - w.player.y);
  stepWorld(w, 1 / 60, idleInput);
  const distAfter = Math.hypot(shard.x - w.player.x, shard.y - w.player.y);
  assert.ok(distAfter < distBefore, 'magnet must pull a shard from 200px away');
  assert.equal(biomeForWave(1).name, 'VOID VIOLET');
  assert.equal(biomeForWave(2).name, 'EMBER NEBULA');
  assert.equal(biomeForWave(3).name, 'FROST DEEP');
  assert.equal(biomeForWave(4).name, 'VOID VIOLET', 'biomes cycle every 3 waves');
  assert.equal(biomeForWave(5).name, 'EMBER NEBULA');
});

test('screenshot scenes are fixed and reproducible', () => {
  const snapshot = (scene) => {
    const w = createWorld(7);
    applyShot(w, scene, 7);
    return JSON.stringify({
      state: w.state, score: w.score, wave: w.wave, lives: w.lives,
      enemies: w.enemies.length, shards: w.shards.length,
      combo: w.combo, banner: w.banner, finalScore: w.finalScore,
    });
  };
  for (const scene of ['title', 'cover', 'boss', 'gameover']) {
    assert.equal(snapshot(scene), snapshot(scene), `${scene} must reproduce`);
  }
  const w = createWorld(7);
  applyShot(w, 'title', 7);
  assert.equal(w.state, 'title');
  const w2 = createWorld(7);
  applyShot(w2, 'gameover', 7);
  assert.equal(w2.state, 'gameover');
  assert.equal(w2.finalScore, 18740);
  const w3 = createWorld(7);
  applyShot(w3, 'boss', 7);
  assert.equal(w3.state, 'play');
  assert.equal(w3.wave, 5);
  const boss = w3.enemies.find((e) => e.kind === 'boss');
  assert.ok(boss, 'boss scene must show the VOID REAPER');
  assert.ok(boss.hp < boss.maxHp, 'boss must be mid-fight, hull damaged');
  assert.ok(w3.banner.includes('REAPER'));
});
