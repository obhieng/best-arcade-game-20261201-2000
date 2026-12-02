// VOID HARVEST — SALVAGE RUN
// An original top-down arena shooter. Pure canvas 2D, no libraries, no network,
// no external assets. All art is drawn procedurally; all sound is WebAudio synth.
// The game also renders fixed scenes for screenshots: open with
//   ?shot=title|cover|waveclear|gameover&seed=N
// which simulates a fixed number of ticks from a seeded RNG and draws one frame.

export const VIEW_W = 1280;
export const VIEW_H = 480;

// ---- seeded RNG (mulberry32) -------------------------------------------------
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

// ---- tuning ------------------------------------------------------------------
export const TUNING = {
  playerSpeed: 300,
  playerRadius: 14,
  bulletSpeed: 560,
  fireInterval: 0.16,
  rapidInterval: 0.08,
  spreadDuration: 12,
  rapidDuration: 10,
  shieldDuration: 15,
  comboWindow: 3,
  maxCombo: 8,
  shardValue: 10,
  maxEnemies: 42,
  maxParticles: 320,
  hitStopElite: 0.05,
  hitStopBoss: 0.12,
  bossScore: 2000,
  novaDamage: 6,
  novaMaxCharges: 2,
  magnetDuration: 12,
  magnetRadius: 260,
  stalkerDashSpeed: 520,
  stalkerTelegraph: 0.5,
  stalkerCooldown: 1.6,
};

// One biome per wave, rotating in threes — the arena's whole palette shifts,
// so wave 3 (EMBER) and wave 5 (FROST) read as different places in screenshots.
export const BIOMES = [
  { name: 'VOID VIOLET', top: '#0a0620', mid: '#0b1030', bot: '#05060f', hues: [222, 265, 300, 190, 250] },
  { name: 'EMBER NEBULA', top: '#200608', mid: '#301009', bot: '#0f0505', hues: [8, 28, 350, 15, 280] },
  { name: 'FROST DEEP', top: '#041420', mid: '#082030', bot: '#02070f', hues: [190, 210, 170, 230, 200] },
];

export function biomeForWave(wave) {
  return BIOMES[Math.max(0, (wave - 1) % BIOMES.length)];
}

// SURGE waves: every 3rd wave that is NOT a boss wave — spawns twice as fast.
export function isSurgeWave(wave) {
  return wave >= 3 && wave % 3 === 0 && wave % 5 !== 0;
}

export const ENEMY_KINDS = {
  drone: { radius: 14, hp: 1, speed: 95, score: 50, color: '#ff5d7a' },
  weaver: { radius: 13, hp: 2, speed: 70, score: 80, color: '#c77dff' },
  asteroid: { radius: 22, hp: 3, speed: 55, score: 60, color: '#9aa7bd' },
  shardling: { radius: 10, hp: 1, speed: 130, score: 25, color: '#8d99ae' },
  elite: { radius: 26, hp: 12, speed: 68, score: 300, color: '#ffd166' },
  // STALKER: fast hunter — locks on, flashes a 0.5 s telegraph, then dashes.
  stalker: { radius: 12, hp: 2, speed: 150, score: 110, color: '#2ee6a8' },
  // TANK: slow armored brawler, soaks bullets, drops extra shards.
  tank: { radius: 30, hp: 8, speed: 38, score: 150, color: '#f97316' },
  // VOID REAPER: the boss. One per wave multiple of 5, three attack phases
  // as its hull fails. hp scales with wave in spawnEnemy.
  boss: { radius: 46, hp: 50, speed: 55, score: 2000, color: '#ff2e63' },
};

export const POWERUP_KINDS = ['SPREAD', 'RAPID', 'SHIELD', 'LIFE', 'MAGNET'];
export const POWERUP_COLORS = {
  SPREAD: '#22d3ee',
  RAPID: '#f472b6',
  SHIELD: '#4ade80',
  LIFE: '#ffd166',
  MAGNET: '#a78bfa',
};

// How many of each enemy a wave fields. Later waves add weavers, asteroids,
// stalkers (wave 2+), tanks (wave 4+), elites on waves 6/9/12/... and, every
// 5th wave, one VOID REAPER boss. Surge waves (3rd, non-boss) spawn faster.
export function waveComposition(wave) {
  const drones = 5 + wave * 2;
  const weavers = wave >= 2 ? 1 + Math.floor(wave / 2) : 0;
  const asteroids = wave >= 3 ? Math.floor(wave / 2) : 0;
  const stalkers = wave >= 2 ? 1 + Math.floor(wave / 3) : 0;
  const tanks = wave >= 4 ? Math.floor(wave / 4) : 0;
  const elites = wave >= 6 && wave % 5 !== 0 && wave % 3 === 0 ? 1 : 0;
  const boss = wave >= 5 && wave % 5 === 0 ? 1 : 0;
  return { drone: drones, weaver: weavers, asteroid: asteroids, stalker: stalkers, tank: tanks, elite: elites, boss };
}

export function waveTotal(wave) {
  const c = waveComposition(wave);
  return c.drone + c.weaver + c.asteroid + c.elite + c.boss;
}

// Score for destroying an enemy of a kind, before the combo multiplier applies
// to shards. Kills pay their flat value; shards pay value x combo.
export function scoreForKill(kind) {
  return ENEMY_KINDS[kind]?.score ?? 0;
}

export function comboMultiplier(combo) {
  return Math.max(1, Math.min(TUNING.maxCombo, combo));
}

// ---- world -------------------------------------------------------------------
export function createWorld(seed = 7) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let layer = 0; layer < 3; layer++) {
    const count = 46 + layer * 30;
    for (let i = 0; i < count; i++) {
      stars.push({
        x: rng() * VIEW_W,
        y: rng() * VIEW_H,
        layer,
        size: 0.6 + layer * 0.55 + rng() * 0.7,
        twinkle: rng() * Math.PI * 2,
      });
    }
  }
  const nebulas = [];
  for (let i = 0; i < 5; i++) {
    nebulas.push({
      x: rng() * VIEW_W,
      y: rng() * VIEW_H,
      r: 130 + rng() * 190,
      hue: pick(rng, [222, 265, 300, 190, 250]),
    });
  }
  return {
    seed,
    rng,
    time: 0,
    state: 'title', // title | play | waveclear | pause | gameover
    stateTimer: 0,
    score: 0,
    highScore: 0,
    lives: 3,
    wave: 0,
    combo: 0,
    comboTimer: 0,
    kills: 0,
    shardsCollected: 0,
    player: {
      x: VIEW_W / 2, y: VIEW_H / 2, vx: 0, vy: 0,
      angle: -Math.PI / 2, radius: TUNING.playerRadius,
      fireCooldown: 0, spreadTimer: 0, rapidTimer: 0, shieldTimer: 0,
      magnetTimer: 0, novaCharges: 1,
      invulnerable: 0, thrust: 0,
    },
    enemies: [],
    bullets: [],
    enemyBullets: [],
    shards: [],
    powerups: [],
    particles: [],
    popups: [],
    stars,
    nebulas,
    spawnQueue: [],
    spawnTimer: 0,
    banner: '',
    bannerTimer: 0,
    shake: 0,
    hitStop: 0,
    bossesSlain: 0,
    novasUsed: 0,
    novaFlash: 0,
    surge: false,
    newHighScore: false,
    finalScore: 0,
    finalWave: 0,
    muted: false,
  };
}

export function startWave(world, n) {
  world.wave = n;
  world.surge = isSurgeWave(n);
  const comp = waveComposition(n);
  const queue = [];
  for (const kind of ['drone', 'weaver', 'asteroid', 'stalker', 'tank', 'elite', 'boss']) {
    for (let i = 0; i < comp[kind]; i++) queue.push(kind);
  }
  // Shuffle the queue with the world's seeded RNG so the spawn order is fixed.
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(world.rng() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  world.spawnQueue = queue;
  world.spawnTimer = 0.4;
  const biome = biomeForWave(n);
  world.banner = world.surge ? `⚡ SURGE WAVE ${n} — ${biome.name} ⚡` : `WAVE ${n} — ${biome.name}`;
  world.bannerTimer = 2.2;
}

export function spawnEnemy(world, kind) {
  const def = ENEMY_KINDS[kind];
  const rng = world.rng;
  const margin = 40;
  // Spawn at a random edge, away from the player.
  let x = 0;
  let y = 0;
  for (let tries = 0; tries < 12; tries++) {
    const edge = Math.floor(rng() * 4);
    if (edge === 0) { x = rng() * VIEW_W; y = -margin; }
    else if (edge === 1) { x = VIEW_W + margin; y = rng() * VIEW_H; }
    else if (edge === 2) { x = rng() * VIEW_W; y = VIEW_H + margin; }
    else { x = -margin; y = rng() * VIEW_H; }
    const dx = x - world.player.x;
    const dy = y - world.player.y;
    if (dx * dx + dy * dy > 220 * 220) break;
  }
  const speedScale = 1 + (world.wave - 1) * 0.045;
  // Boss hull grows with the wave it guards.
  const bonusHp = kind === 'elite'
    ? Math.floor(world.wave / 5)
    : kind === 'boss' ? world.wave * 2 : 0;
  const enemy = {
    kind,
    x, y,
    vx: 0, vy: 0,
    radius: def.radius,
    hp: def.hp + bonusHp,
    maxHp: def.hp + bonusHp,
    speed: def.speed * speedScale,
    color: def.color,
    phase: rng() * Math.PI * 2,
    fireTimer: 1 + rng() * 1.4,
    summonTimer: 4,
    attackCount: 0,
    enraged: false,
    hitFlash: 0,
    spin: (rng() - 0.5) * 1.6,
    angle: rng() * Math.PI * 2,
    // Stalker dash state: 'chase' → 'telegraph' (0.5 s, flashes) → 'dash'.
    dashState: 'chase',
    dashTimer: 1.2 + rng() * 0.8,
    dashX: 0,
    dashY: 0,
  };
  world.enemies.push(enemy);
  if (kind === 'boss') {
    world.banner = '⚠ VOID REAPER ⚠';
    world.bannerTimer = 2.4;
    world.shake = Math.max(world.shake, 8);
    if (typeof window !== 'undefined') sfxHit();
  }
  return enemy;
}

// NOVA BOMB: spends one charge — clears every enemy bullet and deals 6
// damage to every enemy on screen (bosses included, never insta-killed).
// Returns false when no charge is left.
export function fireNova(world) {
  const p = world.player;
  if (world.state !== 'play' || p.novaCharges <= 0) return false;
  p.novaCharges -= 1;
  world.novasUsed += 1;
  world.novaFlash = 0.5;
  world.enemyBullets = [];
  world.shake = Math.min(14, world.shake + 9);
  explode(world, p.x, p.y, '#ffffff', 30);
  for (const e of [...world.enemies]) {
    e.hp -= TUNING.novaDamage;
    e.hitFlash = 1;
    if (e.hp <= 0) killEnemy(world, e);
  }
  addPopup(world, p.x, p.y - 30, 'NOVA!', '#ffffff');
  if (typeof window !== 'undefined') sfxHit();
  return true;
}

// ---- combat ------------------------------------------------------------------
function fireBullet(world, angle, speedScale = 1) {
  const p = world.player;
  const bx = p.x + Math.cos(angle) * (p.radius + 10);
  const by = p.y + Math.sin(angle) * (p.radius + 10);
  world.bullets.push({
    x: bx, y: by,
    vx: Math.cos(angle) * TUNING.bulletSpeed * speedScale,
    vy: Math.sin(angle) * TUNING.bulletSpeed * speedScale,
    life: 1.1,
  });
}

export function playerFire(world) {
  const p = world.player;
  if (p.fireCooldown > 0) return;
  p.fireCooldown = p.rapidTimer > 0 ? TUNING.rapidInterval : TUNING.fireInterval;
  if (p.spreadTimer > 0) {
    fireBullet(world, p.angle - 0.22);
    fireBullet(world, p.angle);
    fireBullet(world, p.angle + 0.22);
  } else {
    fireBullet(world, p.angle);
  }
  // Muzzle flash: two short-lived sparks at the gun tip.
  for (let i = 0; i < 2; i++) {
    if (world.particles.length >= TUNING.maxParticles) break;
    const a = p.angle + (i === 0 ? -0.25 : 0.25);
    world.particles.push({
      x: p.x + Math.cos(p.angle) * (p.radius + 12),
      y: p.y + Math.sin(p.angle) * (p.radius + 12),
      vx: Math.cos(a) * 160, vy: Math.sin(a) * 160,
      life: 0.06, maxLife: 0.06, size: 3, color: '#ffd166',
    });
  }
  if (typeof window !== 'undefined') sfxShoot();
}

function updatePlayer(world, dt, input) {
  const p = world.player;
  let ax = 0;
  let ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  const len = Math.hypot(ax, ay);
  if (len > 0) {
    ax /= len;
    ay /= len;
    p.vx += ax * 1500 * dt;
    p.vy += ay * 1500 * dt;
    p.thrust = 1;
  } else {
    p.thrust = 0;
  }
  // Drag + speed cap.
  p.vx *= Math.pow(0.12, dt);
  p.vy *= Math.pow(0.12, dt);
  const sp = Math.hypot(p.vx, p.vy);
  if (sp > TUNING.playerSpeed) {
    p.vx = (p.vx / sp) * TUNING.playerSpeed;
    p.vy = (p.vy / sp) * TUNING.playerSpeed;
  }
  p.x = Math.max(p.radius, Math.min(VIEW_W - p.radius, p.x + p.vx * dt));
  p.y = Math.max(p.radius, Math.min(VIEW_H - p.radius, p.y + p.vy * dt));
  p.angle = Math.atan2(input.aimY - p.y, input.aimX - p.x);
  if (p.fireCooldown > 0) p.fireCooldown -= dt;
  if (p.invulnerable > 0) p.invulnerable -= dt;
  if (p.spreadTimer > 0) p.spreadTimer -= dt;
  if (p.rapidTimer > 0) p.rapidTimer -= dt;
  if (p.shieldTimer > 0) p.shieldTimer -= dt;
  if (p.magnetTimer > 0) p.magnetTimer -= dt;
  if (input.fire) playerFire(world);
}

function updateEnemies(world, dt) {
  const p = world.player;
  for (const e of world.enemies) {
    e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (e.kind === 'drone' || e.kind === 'shardling' || e.kind === 'elite') {
      e.vx = (dx / dist) * e.speed;
      e.vy = (dy / dist) * e.speed;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.angle = Math.atan2(dy, dx);
    } else if (e.kind === 'stalker') {
      // Chase, then lock on: 0.5 s telegraph (flashing), then one fast dash
      // at the player's position, then a 1.6 s cooldown before the next lock.
      e.dashTimer -= dt;
      if (e.dashState === 'chase') {
        e.vx = (dx / dist) * e.speed;
        e.vy = (dy / dist) * e.speed;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.dashTimer <= 0 && dist < 520) {
          e.dashState = 'telegraph';
          e.dashTimer = TUNING.stalkerTelegraph;
          e.dashX = dx / dist;
          e.dashY = dy / dist;
        }
      } else if (e.dashState === 'telegraph') {
        e.hitFlash = 1;
        if (e.dashTimer <= 0) {
          e.dashState = 'dash';
          e.dashTimer = 0.28;
          e.vx = e.dashX * TUNING.stalkerDashSpeed;
          e.vy = e.dashY * TUNING.stalkerDashSpeed;
        }
      } else {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.dashTimer <= 0) {
          e.dashState = 'chase';
          e.dashTimer = TUNING.stalkerCooldown;
        }
      }
      e.angle = Math.atan2(dy, dx);
    } else if (e.kind === 'tank') {
      // Slow armored brawler: lumbers straight at the player, never dodges.
      e.vx = (dx / dist) * e.speed;
      e.vy = (dy / dist) * e.speed;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.angle = Math.atan2(dy, dx);
    } else if (e.kind === 'weaver') {
      e.phase += dt * 2.4;
      const px = (dx / dist) * e.speed * 0.55;
      const py = (dy / dist) * e.speed * 0.55;
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const sway = Math.sin(e.phase) * 70;
      e.x += (px + perpX * sway) * dt;
      e.y += (py + perpY * sway) * dt;
      e.angle = Math.atan2(dy, dx);
      e.fireTimer -= dt;
      if (e.fireTimer <= 0 && dist < 560 && world.state === 'play') {
        e.fireTimer = Math.max(0.9, 1.5 - world.wave * 0.02) + world.rng() * 0.8;
        world.enemyBullets.push({
          x: e.x, y: e.y,
          vx: (dx / dist) * 230, vy: (dy / dist) * 230,
          life: 3,
        });
      }
    } else if (e.kind === 'asteroid') {
      e.angle += e.spin * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.vx === 0 && e.vy === 0) {
        const a = world.rng() * Math.PI * 2;
        e.vx = Math.cos(a) * e.speed;
        e.vy = Math.sin(a) * e.speed;
      }
      // Drifters bounce off the walls instead of leaving the arena.
      if (e.x < e.radius || e.x > VIEW_W - e.radius) e.vx *= -1;
      if (e.y < e.radius || e.y > VIEW_H - e.radius) e.vy *= -1;
      e.x = Math.max(e.radius, Math.min(VIEW_W - e.radius, e.x));
      e.y = Math.max(e.radius, Math.min(VIEW_H - e.radius, e.y));
    }
    if (e.kind === 'elite') {
      e.fireTimer -= dt;
      if (e.fireTimer <= 0 && dist < 620 && world.state === 'play') {
        e.fireTimer = 2.1;
        for (const off of [-0.3, 0, 0.3]) {
          const a = Math.atan2(dy, dx) + off;
          world.enemyBullets.push({
            x: e.x, y: e.y,
            vx: Math.cos(a) * 250, vy: Math.sin(a) * 250,
            life: 3,
          });
        }
      }
    }
    if (e.kind === 'boss') {
      // VOID REAPER: slow chase, three attack phases as its hull fails.
      const frac = e.hp / e.maxHp;
      if (frac < 1 / 3 && !e.enraged) {
        e.enraged = true;
        addPopup(world, e.x, e.y - 56, 'ENRAGED!', '#ff2e63');
        world.shake = Math.max(world.shake, 7);
      }
      const rage = e.enraged ? 1.4 : 1;
      e.vx = (dx / dist) * e.speed * rage;
      e.vy = (dy / dist) * e.speed * rage;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.angle += dt * 0.8;
      e.fireTimer -= dt;
      if (e.fireTimer <= 0 && world.state === 'play') {
        // Phase 1: radial bursts only. Phase 2+: alternate radial / aimed 5-spread.
        const aimed = frac <= 2 / 3 && e.attackCount % 2 === 1;
        e.attackCount += 1;
        if (aimed) {
          const base = Math.atan2(dy, dx);
          for (const off of [-0.4, -0.2, 0, 0.2, 0.4]) {
            world.enemyBullets.push({
              x: e.x, y: e.y,
              vx: Math.cos(base + off) * 260, vy: Math.sin(base + off) * 260,
              life: 3,
            });
          }
        } else {
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2 + e.phase;
            world.enemyBullets.push({
              x: e.x, y: e.y,
              vx: Math.cos(a) * 210, vy: Math.sin(a) * 210,
              life: 3.5,
            });
          }
        }
        e.fireTimer = e.enraged ? 2.0 : frac > 2 / 3 ? 2.6 : 1.8;
      }
      // Phase 2+: summon drone escorts every 4 s.
      e.summonTimer -= dt;
      if (e.summonTimer <= 0 && frac <= 2 / 3 && world.enemies.length < TUNING.maxEnemies - 3) {
        e.summonTimer = 4;
        for (let i = 0; i < 3; i++) {
          const s = spawnEnemy(world, 'drone');
          s.x = e.x + (world.rng() - 0.5) * 90;
          s.y = e.y + (world.rng() - 0.5) * 90;
        }
      }
    }
  }
}

function updateBullets(world, dt) {
  for (const b of world.bullets) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
  }
  world.bullets = world.bullets.filter(
    (b) => b.life > 0 && b.x > -20 && b.x < VIEW_W + 20 && b.y > -20 && b.y < VIEW_H + 20,
  );
  for (const b of world.enemyBullets) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
  }
  world.enemyBullets = world.enemyBullets.filter(
    (b) => b.life > 0 && b.x > -20 && b.x < VIEW_W + 20 && b.y > -20 && b.y < VIEW_H + 20,
  );
}

function addPopup(world, x, y, text, color) {
  world.popups.push({ x, y, text, color: color || '#cfe8ff', life: 1 });
}

export function explode(world, x, y, color, count = 18) {
  for (let i = 0; i < count; i++) {
    if (world.particles.length >= TUNING.maxParticles) break;
    const a = world.rng() * Math.PI * 2;
    const sp = 40 + world.rng() * 220;
    world.particles.push({
      x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.4 + world.rng() * 0.5, maxLife: 0.9,
      size: 1.5 + world.rng() * 2.5,
      color,
    });
  }
  world.shake = Math.min(9, world.shake + 3);
}

function dropShard(world, x, y) {
  const a = world.rng() * Math.PI * 2;
  const sp = 30 + world.rng() * 90;
  world.shards.push({
    x, y,
    vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
    value: TUNING.shardValue,
    life: 9,
  });
}

function dropPowerup(world, x, y) {
  const roll = world.rng();
  let kind = null;
  if (roll < 0.05) kind = 'SPREAD';
  else if (roll < 0.09) kind = 'RAPID';
  else if (roll < 0.12) kind = 'SHIELD';
  else if (roll < 0.14 && world.wave >= 3) kind = 'LIFE';
  if (!kind) return;
  world.powerups.push({ x, y, kind, life: 10 });
}

export function killEnemy(world, enemy) {
  const idx = world.enemies.indexOf(enemy);
  if (idx >= 0) world.enemies.splice(idx, 1);
  world.kills++;
  world.score += scoreForKill(enemy.kind);
  addPopup(world, enemy.x, enemy.y, `+${scoreForKill(enemy.kind)}`, '#ffd166');
  explode(world, enemy.x, enemy.y, enemy.color, enemy.kind === 'boss' ? 40 : enemy.kind === 'elite' ? 34 : 18);
  const shards = enemy.kind === 'boss' ? 12 : enemy.kind === 'elite' ? 5 : enemy.kind === 'tank' ? 4 : enemy.kind === 'asteroid' ? 3 : 2;
  for (let i = 0; i < shards; i++) dropShard(world, enemy.x, enemy.y);
  if (enemy.kind === 'boss') {
    // Boss down: hit-stop freeze, a guaranteed power-up, and a big moment.
    world.hitStop = TUNING.hitStopBoss;
    world.bossesSlain += 1;
    world.player.novaCharges = Math.min(TUNING.novaMaxCharges, world.player.novaCharges + 1);
    world.shake = Math.min(14, world.shake + 8);
    addPopup(world, enemy.x, enemy.y - 56, 'BOSS DOWN!', '#ff2e63');
    const kind = pick(world.rng, POWERUP_KINDS);
    world.powerups.push({ x: enemy.x, y: enemy.y, kind, life: 10 });
  } else if (enemy.kind === 'elite') {
    world.hitStop = TUNING.hitStopElite;
  }
  if (enemy.kind === 'asteroid') {
    for (let i = 0; i < 2; i++) {
      const s = spawnEnemy(world, 'shardling');
      s.x = enemy.x + (world.rng() - 0.5) * 30;
      s.y = enemy.y + (world.rng() - 0.5) * 30;
    }
  }
  // One in seven kills drops a power-up.
  if (world.rng() < 1 / 7) dropPowerup(world, enemy.x, enemy.y);
  if (typeof window !== 'undefined') sfxExplosion();
}

function collideBullets(world) {
  for (const b of [...world.bullets]) {
    for (const e of [...world.enemies]) {
      const dx = b.x - e.x;
      const dy = b.y - e.y;
      const rr = e.radius + 4;
      if (dx * dx + dy * dy > rr * rr) continue;
      b.life = 0;
      e.hp -= 1;
      e.hitFlash = 1;
      if (e.hp <= 0) killEnemy(world, e);
      break;
    }
  }
  world.bullets = world.bullets.filter((b) => b.life > 0);
}

function collidePlayer(world) {
  const p = world.player;
  if (p.invulnerable > 0) return;
  for (const e of [...world.enemies]) {
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const rr = p.radius + e.radius - 4;
    if (dx * dx + dy * dy > rr * rr) continue;
    hurtPlayer(world, e.x, e.y);
    if (e.kind !== 'elite' && e.kind !== 'boss') {
      e.hp -= 2;
      if (e.hp <= 0) killEnemy(world, e);
    }
    return;
  }
  for (const b of [...world.enemyBullets]) {
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const rr = p.radius + 4;
    if (dx * dx + dy * dy > rr * rr) continue;
    b.life = 0;
    hurtPlayer(world, b.x, b.y);
    return;
  }
  world.enemyBullets = world.enemyBullets.filter((b) => b.life > 0);
}

export function hurtPlayer(world, fromX, fromY) {
  const p = world.player;
  if (p.shieldTimer > 0) {
    p.shieldTimer = 0;
    p.invulnerable = 1.2;
    addPopup(world, p.x, p.y - 26, 'SHIELD DOWN', '#4ade80');
    explode(world, p.x, p.y, '#4ade80', 12);
    return;
  }
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  p.invulnerable = 2;
  explode(world, p.x, p.y, '#22d3ee', 26);
  world.shake = 10;
  if (typeof window !== 'undefined') sfxHit();
  if (world.lives <= 0) {
    gameOver(world);
  }
}

function updatePickups(world, dt) {
  const p = world.player;
  for (const s of world.shards) {
    const dx = p.x - s.x;
    const dy = p.y - s.y;
    const dist = Math.hypot(dx, dy) || 1;
    // MAGNET pulls shards in from far away; without it they only drift close.
    const pullRadius = p.magnetTimer > 0 ? TUNING.magnetRadius : 130;
    if (dist < pullRadius) {
      s.vx += (dx / dist) * 520 * dt;
      s.vy += (dy / dist) * 520 * dt;
    } else {
      s.vx *= Math.pow(0.4, dt);
      s.vy *= Math.pow(0.4, dt);
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (dist < p.radius + 10) {
      s.life = 0;
      world.combo = Math.min(TUNING.maxCombo, world.combo + 1);
      world.comboTimer = TUNING.comboWindow;
      const gain = s.value * comboMultiplier(world.combo);
      world.score += gain;
      world.shardsCollected++;
      addPopup(world, s.x, s.y, `+${gain}`, '#7df9ff');
      if (typeof window !== 'undefined') sfxPickup();
    }
  }
  world.shards = world.shards.filter((s) => s.life > 0);
  for (const u of world.powerups) {
    u.life -= dt;
    const dx = p.x - u.x;
    const dy = p.y - u.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist < p.radius + 16) {
      u.life = 0;
      applyPowerup(world, u.kind);
    }
  }
  world.powerups = world.powerups.filter((u) => u.life > 0);
}

export function applyPowerup(world, kind) {
  const p = world.player;
  if (kind === 'SPREAD') {
    p.spreadTimer = TUNING.spreadDuration;
    addPopup(world, p.x, p.y - 26, 'SPREAD SHOT!', POWERUP_COLORS.SPREAD);
  } else if (kind === 'RAPID') {
    p.rapidTimer = TUNING.rapidDuration;
    addPopup(world, p.x, p.y - 26, 'RAPID FIRE!', POWERUP_COLORS.RAPID);
  } else if (kind === 'SHIELD') {
    p.shieldTimer = TUNING.shieldDuration;
    addPopup(world, p.x, p.y - 26, 'SHIELD UP!', POWERUP_COLORS.SHIELD);
  } else if (kind === 'LIFE') {
    world.lives += 1;
    addPopup(world, p.x, p.y - 26, '+1 LIFE!', POWERUP_COLORS.LIFE);
  } else if (kind === 'MAGNET') {
    p.magnetTimer = TUNING.magnetDuration;
    addPopup(world, p.x, p.y - 26, 'MAGNET!', POWERUP_COLORS.MAGNET);
  }
  if (typeof window !== 'undefined') sfxPowerup();
}

// ---- main step ---------------------------------------------------------------
export function gameOver(world) {
  world.state = 'gameover';
  world.banner = '';
  world.bannerTimer = 0;
  world.finalScore = world.score;
  world.finalWave = world.wave;
  world.newHighScore = world.score > world.highScore;
  if (world.newHighScore) world.highScore = world.score;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('void-harvest-highscore', String(world.highScore));
    } catch { /* storage unavailable: high score just does not persist */ }
    sfxGameOver();
  }
}

export function startGame(world) {
  world.score = 0;
  world.lives = 3;
  world.combo = 0;
  world.comboTimer = 0;
  world.kills = 0;
  world.shardsCollected = 0;
  world.enemies = [];
  world.bullets = [];
  world.enemyBullets = [];
  world.shards = [];
  world.powerups = [];
  world.particles = [];
  world.popups = [];
  world.newHighScore = false;
  world.bossesSlain = 0;
  world.novasUsed = 0;
  world.novaFlash = 0;
  world.surge = false;
  const p = world.player;
  p.x = VIEW_W / 2;
  p.y = VIEW_H / 2;
  p.vx = 0;
  p.vy = 0;
  p.angle = -Math.PI / 2;
  p.fireCooldown = 0;
  p.spreadTimer = 0;
  p.rapidTimer = 0;
  p.shieldTimer = 0;
  p.magnetTimer = 0;
  p.novaCharges = 1;
  p.invulnerable = 1;
  world.state = 'play';
  startWave(world, 1);
}

function updateFx(world, dt) {
  for (const pt of world.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= Math.pow(0.2, dt);
    pt.vy *= Math.pow(0.2, dt);
    pt.life -= dt;
  }
  world.particles = world.particles.filter((pt) => pt.life > 0);
  for (const pu of world.popups) {
    pu.y -= 34 * dt;
    pu.life -= dt;
  }
  world.popups = world.popups.filter((pu) => pu.life > 0);
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.novaFlash > 0) world.novaFlash = Math.max(0, world.novaFlash - dt);
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 26);
}

export function stepWorld(world, dt, input) {
  world.time += dt;
  if (world.state === 'play') {
    // Hit-stop: a brief freeze on elite/boss kills. FX keep decaying so the
    // frame still feels alive; gameplay resumes when the timer runs out.
    if (world.hitStop > 0) {
      world.hitStop -= dt;
      updateFx(world, dt);
      return;
    }
    updatePlayer(world, dt, input);
    // Spawn from the queue, a few at a time, until it is empty.
    // Surge waves spawn twice as fast.
    if (world.spawnQueue.length > 0) {
      world.spawnTimer -= dt;
      if (world.spawnTimer <= 0 && world.enemies.length < TUNING.maxEnemies) {
        const kind = world.spawnQueue.shift();
        spawnEnemy(world, kind);
        const base = Math.max(0.10, 0.50 - world.wave * 0.03);
        world.spawnTimer = world.surge ? base / 2 : base;
      }
    }
    updateEnemies(world, dt);
    updateBullets(world, dt);
    collideBullets(world);
    collidePlayer(world);
    updatePickups(world, dt);
    updateFx(world, dt);
    // Wave cleared: queue empty and no enemies left (shardlings included).
    if (world.state === 'play' && world.spawnQueue.length === 0 && world.enemies.length === 0) {
      const bonus = world.surge ? 150 * world.wave : 100 * world.wave;
      world.score += bonus;
      // Every 4th cleared wave recharges one NOVA.
      if (world.wave % 4 === 0) {
        world.player.novaCharges = Math.min(TUNING.novaMaxCharges, world.player.novaCharges + 1);
      }
      world.state = 'waveclear';
      world.stateTimer = 2.4;
      world.banner = `WAVE ${world.wave} CLEARED  +${bonus}`;
      world.bannerTimer = 2.4;
      if (typeof window !== 'undefined') sfxWaveClear();
    }
  } else if (world.state === 'waveclear') {
    updateFx(world, dt);
    updateBullets(world, dt);
    updatePickups(world, dt);
    world.stateTimer -= dt;
    if (world.stateTimer <= 0) {
      world.state = 'play';
      startWave(world, world.wave + 1);
    }
  } else if (world.state === 'title' || world.state === 'gameover' || world.state === 'pause') {
    updateFx(world, dt);
  }
}

// ---- fixed screenshot scenes ---------------------------------------------------
// Each scene simulates a fixed number of 1/60 s ticks from the seeded RNG, so
// the same seed always draws the same frame.
export function applyShot(world, scene, seed = 7) {
  const fixedInput = { up: false, down: false, left: false, right: false, fire: true, aimX: 900, aimY: 150 };
  if (scene === 'title') {
    world.state = 'title';
    world.highScore = 12480;
    world.score = 0;
    world.wave = 0;
    world.lives = 3;
    return;
  }
  if (scene === 'gameover') {
    startGame(world);
    world.score = 18740;
    world.wave = 7;
    world.kills = 96;
    world.shardsCollected = 143;
    world.novasUsed = 2;
    gameOver(world);
    return;
  }
  if (scene === 'cover') {
    // v3 showcase: SURGE wave 3 in the FROST DEEP biome — stalkers, a tank,
    // magnet running, NOVA charged. The frame must read as a new place.
    startGame(world);
    startWave(world, 3);
    // Fast-forward: 8 seconds of scripted play, firing toward the action.
    for (let i = 0; i < 480; i++) {
      const t = i / 60;
      const input = {
        up: Math.sin(t * 1.7) > 0.2,
        down: Math.sin(t * 1.7) < -0.2,
        left: Math.cos(t * 1.3) < -0.2,
        right: Math.cos(t * 1.3) > 0.2,
        fire: true,
        aimX: 640 + Math.cos(t * 0.9) * 420,
        aimY: 240 + Math.sin(t * 1.1) * 150,
      };
      stepWorld(world, 1 / 60, input);
      if (world.state !== 'play') break;
    }
    world.combo = 4;
    world.comboTimer = TUNING.comboWindow;
    // Park the ship in clear space so it reads as the hero of the frame.
    world.player.x = 420;
    world.player.y = 360;
    world.player.invulnerable = 0;
    world.player.magnetTimer = TUNING.magnetDuration - 2;
    world.player.novaCharges = 2;
    // Guarantee the new enemy kinds are visible in the frame.
    if (!world.enemies.some((e) => e.kind === 'stalker')) {
      const s = spawnEnemy(world, 'stalker');
      s.x = 820; s.y = 170;
    }
    if (!world.enemies.some((e) => e.kind === 'tank')) {
      const t = spawnEnemy(world, 'tank');
      t.x = 950; t.y = 300;
    }
    return;
  }
  if (scene === 'boss') {
    // v2 showcase: mid-fight against the VOID REAPER on wave 5.
    startGame(world);
    startWave(world, 5);
    let bossSeen = false;
    let fightTicks = 0;
    for (let i = 0; i < 2400; i++) {
      const t = i / 60;
      const input = {
        up: Math.sin(t * 1.5) > 0.2,
        down: Math.sin(t * 1.5) < -0.2,
        left: Math.cos(t * 1.1) < -0.2,
        right: Math.cos(t * 1.1) > 0.2,
        fire: true,
        aimX: 640 + Math.cos(t * 0.8) * 420,
        aimY: 240 + Math.sin(t * 1.0) * 150,
      };
      stepWorld(world, 1 / 60, input);
      if (world.enemies.some((e) => e.kind === 'boss')) {
        if (!bossSeen) { bossSeen = true; fightTicks = 0; }
        else fightTicks++;
        if (fightTicks >= 240) break;
      }
      if (world.state !== 'play') break;
    }
    // Guarantee the boss is on screen even if the sim ended early.
    if (!world.enemies.some((e) => e.kind === 'boss')) {
      world.state = 'play';
      const b = spawnEnemy(world, 'boss');
      b.x = 900;
      b.y = 160;
      b.hp = Math.floor(b.maxHp * 0.55);
    }
    // Mid-fight frame: boss damaged, player powered up, banner fresh.
    const boss = world.enemies.find((e) => e.kind === 'boss');
    if (boss && boss.hp >= boss.maxHp) boss.hp = Math.floor(boss.maxHp * 0.55);
    world.banner = '⚠ VOID REAPER ⚠';
    world.bannerTimer = 2.4;
    world.lives = 3;
    world.combo = 5;
    world.comboTimer = TUNING.comboWindow;
    world.player.x = 420;
    world.player.y = 360;
    world.player.invulnerable = 0;
    world.player.spreadTimer = TUNING.spreadDuration - 3;
    world.player.shieldTimer = TUNING.shieldDuration - 5;
    world.player.novaCharges = 2;
    return;
  }
  // Unknown scene: fall back to the title screen.
  world.state = 'title';
}

// ---- rendering -----------------------------------------------------------------
function drawBackground(ctx, world) {
  // The palette follows the wave's biome, so each wave reads as a new place.
  const biome = biomeForWave(Math.max(1, world.wave));
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, biome.top);
  g.addColorStop(0.55, biome.mid);
  g.addColorStop(1, biome.bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < world.nebulas.length; i++) {
    const n = world.nebulas[i];
    const hue = biome.hues[i % biome.hues.length];
    const rg = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    rg.addColorStop(0, `hsla(${hue}, 80%, 42%, 0.16)`);
    rg.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }
  for (const s of world.stars) {
    const drift = world.time * (4 + s.layer * 9);
    const x = ((s.x - drift) % VIEW_W + VIEW_W) % VIEW_W;
    const tw = 0.55 + 0.45 * Math.sin(world.time * 2 + s.twinkle);
    ctx.globalAlpha = tw * (0.35 + s.layer * 0.25);
    ctx.fillStyle = s.layer === 2 ? '#cfe8ff' : '#8fa8d8';
    ctx.fillRect(x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawShip(ctx, x, y, angle, radius, color, thrust) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (thrust > 0) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-radius - 2, 5);
    ctx.lineTo(-radius - 14, 0);
    ctx.lineTo(-radius - 2, -5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(radius + 6, 0);
  ctx.lineTo(-radius, radius - 3);
  ctx.lineTo(-radius + 6, 0);
  ctx.lineTo(-radius, -radius + 3);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0b1030';
  ctx.beginPath();
  ctx.arc(2, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx, e) {
  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.hitFlash > 0) {
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 18;
  } else {
    ctx.shadowColor = e.color;
    ctx.shadowBlur = 10;
  }
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
  if (e.kind === 'drone') {
    ctx.rotate(e.angle);
    ctx.beginPath();
    ctx.moveTo(e.radius, 0);
    ctx.lineTo(-e.radius * 0.7, e.radius * 0.8);
    ctx.lineTo(-e.radius * 0.3, 0);
    ctx.lineTo(-e.radius * 0.7, -e.radius * 0.8);
    ctx.closePath();
    ctx.fill();
  } else if (e.kind === 'weaver') {
    ctx.rotate(e.angle);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const r = i % 2 === 0 ? e.radius : e.radius * 0.55;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (e.kind === 'stalker') {
    // A slim dart; while telegraphing it flashes white — the dash warning.
    ctx.rotate(e.angle);
    ctx.beginPath();
    ctx.moveTo(e.radius + 6, 0);
    ctx.lineTo(-e.radius, e.radius * 0.7);
    ctx.lineTo(-e.radius * 0.4, 0);
    ctx.lineTo(-e.radius, -e.radius * 0.7);
    ctx.closePath();
    ctx.fill();
    if (e.dashState === 'telegraph') {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (e.kind === 'tank') {
    // A heavy hexagon with an armor ring.
    ctx.rotate(e.angle);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const px = Math.cos(a) * e.radius;
      const py = Math.sin(a) * e.radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(5,6,15,0.6)';
    ctx.beginPath();
    ctx.arc(0, 0, e.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'asteroid' || e.kind === 'shardling') {
    ctx.rotate(e.angle);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = e.radius * (0.78 + 0.22 * Math.sin(i * 2.7 + e.phase));
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(5,6,15,0.55)';
    ctx.beginPath();
    ctx.arc(-e.radius * 0.25, -e.radius * 0.2, e.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'elite') {
    ctx.rotate(e.angle);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? e.radius : e.radius * 0.6;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0b1030';
    ctx.beginPath();
    ctx.arc(0, 0, e.radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'boss') {
    ctx.rotate(e.angle);
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 === 0 ? e.radius : e.radius * 0.72;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ff8fab';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(e.angle * 4);
    ctx.beginPath();
    ctx.arc(0, 0, e.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (e.maxHp > 1 && e.hp < e.maxHp) {
    const w = e.radius * 2;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(e.x - w / 2, e.y - e.radius - 10, w, 4);
    ctx.fillStyle = e.color;
    ctx.fillRect(e.x - w / 2, e.y - e.radius - 10, (w * e.hp) / e.maxHp, 4);
  }
}

function drawHud(ctx, world) {
  const p = world.player;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  // Score, big, top center.
  ctx.font = 'bold 30px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 12;
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW_W / 2, 36);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 11px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#7d8db1';
  ctx.fillText('SCORE', VIEW_W / 2, 52);
  // Combo meter under the score.
  if (world.combo > 1) {
    const mult = comboMultiplier(world.combo);
    ctx.font = 'bold 16px "Segoe UI", Verdana, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`COMBO x${mult}`, VIEW_W / 2, 76);
    const barW = 90;
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(VIEW_W / 2 - barW / 2, 82, barW, 5);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(VIEW_W / 2 - barW / 2, 82, barW * (world.comboTimer / TUNING.comboWindow), 5);
  }
  // Active power-ups as pills under the score.
  const active = [];
  if (p.spreadTimer > 0) active.push(['SPREAD', Math.ceil(p.spreadTimer), POWERUP_COLORS.SPREAD]);
  if (p.rapidTimer > 0) active.push(['RAPID', Math.ceil(p.rapidTimer), POWERUP_COLORS.RAPID]);
  if (p.shieldTimer > 0) active.push(['SHIELD', Math.ceil(p.shieldTimer), POWERUP_COLORS.SHIELD]);
  if (p.magnetTimer > 0) active.push(['MAGNET', Math.ceil(p.magnetTimer), POWERUP_COLORS.MAGNET]);
  if (active.length > 0) {
    ctx.font = 'bold 12px "Segoe UI", Verdana, sans-serif';
    const y = world.combo > 1 ? 104 : 84;
    let x = VIEW_W / 2 - ((active.length * 92 - 8) / 2);
    for (const [name, secs, color] of active) {
      ctx.fillStyle = 'rgba(5,6,15,0.7)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, 84, 20, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(`${name} ${secs}s`, x + 42, y + 14);
      x += 92;
    }
  }
  // Lives, top left.
  ctx.textAlign = 'left';
  ctx.font = 'bold 12px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#7d8db1';
  ctx.fillText('LIVES', 18, 22);
  for (let i = 0; i < world.lives; i++) {
    drawShip(ctx, 30 + i * 30, 44, -Math.PI / 2, 9, '#22d3ee', 0);
  }
  ctx.fillStyle = '#7d8db1';
  ctx.font = 'bold 11px "Segoe UI", Verdana, sans-serif';
  ctx.fillText(`HIGH ${Math.max(world.highScore, world.score)}`, 18, 70);
  // Wave, top right — number, biome name, and a progress bar of foes left.
  ctx.textAlign = 'right';
  ctx.font = 'bold 12px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#7d8db1';
  ctx.fillText(world.surge ? 'SURGE WAVE' : 'WAVE', VIEW_W - 18, 22);
  ctx.font = 'bold 26px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = world.surge ? '#facc15' : '#ffffff';
  ctx.fillText(String(Math.max(1, world.wave)), VIEW_W - 18, 50);
  ctx.font = 'bold 11px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#7d8db1';
  ctx.fillText(biomeForWave(Math.max(1, world.wave)).name, VIEW_W - 18, 68);
  const total = waveTotal(Math.max(1, world.wave));
  const left = world.spawnQueue.length + world.enemies.length;
  const barW = 110;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(VIEW_W - 18 - barW, 76, barW, 5);
  ctx.fillStyle = world.surge ? '#facc15' : '#22d3ee';
  ctx.fillRect(VIEW_W - 18 - barW, 76, barW * (total > 0 ? Math.max(0, 1 - left / total) : 1), 5);
  // NOVA charges, bottom left — pips + key hint.
  ctx.textAlign = 'left';
  ctx.font = 'bold 12px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#7d8db1';
  ctx.fillText('NOVA  [E]', 18, VIEW_H - 34);
  for (let i = 0; i < TUNING.novaMaxCharges; i++) {
    ctx.beginPath();
    ctx.arc(30 + i * 22, VIEW_H - 18, 7, 0, Math.PI * 2);
    if (i < p.novaCharges) {
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  // Boss HP bar, bottom center, only while a boss lives.
  const boss = world.enemies.find((e) => e.kind === 'boss');
  if (boss) {
    const barW = 420;
    const barX = VIEW_W / 2 - barW / 2;
    const barY = VIEW_H - 26;
    ctx.textAlign = 'center';
    ctx.font = 'bold 13px "Segoe UI", Verdana, sans-serif';
    ctx.fillStyle = boss.enraged ? '#ff2e63' : '#ff8fab';
    ctx.fillText(boss.enraged ? 'VOID REAPER — ENRAGED' : 'VOID REAPER', VIEW_W / 2, barY - 8);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(barX, barY, barW, 9);
    ctx.fillStyle = '#ff2e63';
    ctx.fillRect(barX, barY, barW * Math.max(0, boss.hp / boss.maxHp), 9);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, 9);
  }
  ctx.textAlign = 'center';
}

function drawBanner(ctx, world) {
  if (world.bannerTimer <= 0 || !world.banner) return;
  const alpha = Math.min(1, world.bannerTimer / 0.6);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 22;
  ctx.fillText(world.banner, VIEW_W / 2, VIEW_H / 2 - 40);
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(5,6,15,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 26;
  ctx.font = 'bold 72px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('VOID HARVEST', VIEW_W / 2, 150);
  ctx.shadowColor = '#f472b6';
  ctx.shadowBlur = 18;
  ctx.font = 'bold 30px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('— SALVAGE RUN —', VIEW_W / 2, 192);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '20px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('Blast drones, weavers and asteroids. Grab the salvage shards.', VIEW_W / 2, 248);
  ctx.fillText('Chain pickups for combo multipliers. Survive the waves.', VIEW_W / 2, 276);
  ctx.font = 'bold 16px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#7d8db1';
  ctx.fillText('WASD / ARROWS move  ·  MOUSE aim  ·  CLICK or SPACE fire  ·  E / RIGHT-CLICK nova  ·  P pause  ·  M mute', VIEW_W / 2, 310);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('BOSS EVERY 5 WAVES — SURGE EVERY 3 — BEWARE THE VOID REAPER', VIEW_W / 2, 348);
  const blink = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 24px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO START', VIEW_W / 2, 394);
  ctx.globalAlpha = 1;
  if (world.highScore > 0) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 16px "Segoe UI", Verdana, sans-serif';
    ctx.fillText(`HIGH SCORE  ${world.highScore}`, VIEW_W / 2, 430);
  }
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(5,6,15,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5d7a';
  ctx.shadowColor = '#ff5d7a';
  ctx.shadowBlur = 24;
  ctx.font = 'bold 64px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('GAME OVER', VIEW_W / 2, 140);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#7d8db1';
  ctx.font = 'bold 14px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW_W / 2, 190);
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 16;
  ctx.font = 'bold 56px "Segoe UI", Verdana, sans-serif';
  ctx.fillText(String(world.finalScore), VIEW_W / 2, 248);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '20px "Segoe UI", Verdana, sans-serif';
  ctx.fillText(`Wave reached: ${world.finalWave}    ·    Kills: ${world.kills}    ·    Shards: ${world.shardsCollected}    ·    Bosses: ${world.bossesSlain}    ·    Novas: ${world.novasUsed}`, VIEW_W / 2, 292);
  if (world.newHighScore) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 22px "Segoe UI", Verdana, sans-serif';
    ctx.fillText('★ NEW HIGH SCORE! ★', VIEW_W / 2, 330);
  }
  ctx.fillStyle = '#7d8db1';
  ctx.font = '16px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('TIP: Chain shards fast — each pickup raises your combo multiplier.', VIEW_W / 2, 356);
  const blink = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 22px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('PRESS ENTER TO PLAY AGAIN', VIEW_W / 2, 380);
  ctx.globalAlpha = 1;
}

function drawPaused(ctx, world) {
  ctx.fillStyle = 'rgba(5,6,15,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
  ctx.fillStyle = '#7d8db1';
  ctx.font = '18px "Segoe UI", Verdana, sans-serif';
  ctx.fillText('Press P or Esc to resume', VIEW_W / 2, VIEW_H / 2 + 36);
}

export function renderWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    // Deterministic shake from the world clock (no Math.random: screenshots
    // must reproduce byte-identically).
    const sx = Math.sin(world.time * 91.7) * world.shake;
    const sy = Math.cos(world.time * 83.3) * world.shake;
    ctx.translate(sx, sy);
  }
  drawBackground(ctx, world);
  if (world.state !== 'title') {
    // Shards (gold diamonds, pulsing).
    for (const s of world.shards) {
      const pulse = 0.7 + 0.3 * Math.sin(world.time * 6 + s.x);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(Math.PI / 4);
      ctx.globalAlpha = Math.min(1, s.life / 2) * pulse;
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    // Power-ups (bobbing circles with a letter).
    for (const u of world.powerups) {
      const bob = Math.sin(world.time * 4 + u.x) * 3;
      ctx.save();
      ctx.translate(u.x, u.y + bob);
      ctx.globalAlpha = Math.min(1, u.life / 2);
      ctx.shadowColor = POWERUP_COLORS[u.kind];
      ctx.shadowBlur = 12;
      ctx.fillStyle = 'rgba(5,6,15,0.85)';
      ctx.strokeStyle = POWERUP_COLORS[u.kind];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = POWERUP_COLORS[u.kind];
      ctx.font = 'bold 13px "Segoe UI", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(u.kind[0], 0, 1);
      ctx.restore();
    }
    ctx.textBaseline = 'alphabetic';
    // Enemies.
    for (const e of world.enemies) drawEnemy(ctx, e);
    // Player (blink while invulnerable).
    const p = world.player;
    if (world.state !== 'gameover' && !(p.invulnerable > 0 && Math.floor(world.time * 12) % 2 === 0)) {
      drawShip(ctx, p.x, p.y, p.angle, p.radius, '#22d3ee', p.thrust);
      if (p.shieldTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(74,222,128,0.85)';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    // Bullets.
    for (const b of world.bullets) {
      ctx.fillStyle = '#7df9ff';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    for (const b of world.enemyBullets) {
      ctx.fillStyle = '#ff5d7a';
      ctx.shadowColor = '#ff5d7a';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    // Particles.
    for (const pt of world.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
    // Floating score popups.
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px "Segoe UI", Verdana, sans-serif';
    for (const pu of world.popups) {
      ctx.globalAlpha = Math.min(1, pu.life);
      ctx.fillStyle = pu.color;
      ctx.fillText(pu.text, pu.x, pu.y);
    }
    ctx.globalAlpha = 1;
    drawHud(ctx, world);
    drawBanner(ctx, world);
    // NOVA flash: a white veil that fades as the blast goes off.
    if (world.novaFlash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.55, world.novaFlash)})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }
  ctx.restore();
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'gameover') drawGameOver(ctx, world);
  if (world.state === 'pause') drawPaused(ctx, world);
}

// ---- audio (WebAudio synth, no files) ------------------------------------------
let audioCtx = null;
let muted = false;

function ensureAudio() {
  if (audioCtx) return audioCtx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  return audioCtx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

function noiseBurst(dur, vol) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}

function sfxShoot() { tone(720, 0.07, 'square', 0.05, 320); }
function sfxExplosion() { noiseBurst(0.22, 0.16); }
function sfxHit() { tone(180, 0.3, 'sawtooth', 0.14, 60); noiseBurst(0.3, 0.2); }
function sfxPickup() { tone(880, 0.09, 'sine', 0.08, 1320); }
function sfxPowerup() { tone(523, 0.1, 'sine', 0.09); setTimeout(() => tone(784, 0.12, 'sine', 0.09), 90); }
function sfxWaveClear() {
  tone(523, 0.12, 'triangle', 0.1);
  setTimeout(() => tone(659, 0.12, 'triangle', 0.1), 110);
  setTimeout(() => tone(784, 0.2, 'triangle', 0.1), 220);
}
function sfxGameOver() {
  tone(392, 0.25, 'sawtooth', 0.1, 196);
  setTimeout(() => tone(311, 0.3, 'sawtooth', 0.1, 155), 240);
  setTimeout(() => tone(233, 0.5, 'sawtooth', 0.1, 110), 520);
}

// ---- browser boot ---------------------------------------------------------------
function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '7') || 7;
  const world = createWorld(seed);
  try {
    const saved = Number(localStorage.getItem('void-harvest-highscore') || '0');
    if (Number.isFinite(saved) && saved > 0) world.highScore = saved;
  } catch { /* storage unavailable */ }

  if (shot) {
    // Fixed scene for screenshots: simulate, draw once, do not animate.
    applyShot(world, shot, seed);
    world.shake = 0;
    renderWorld(ctx, world);
    document.title = `VOID HARVEST — shot ${shot}`;
    return;
  }

  const input = { up: false, down: false, left: false, right: false, fire: false, aimX: VIEW_W / 2, aimY: 100 };
  const keys = {};
  const updateKeys = () => {
    input.up = !!(keys['arrowup'] || keys['w']);
    input.down = !!(keys['arrowdown'] || keys['s']);
    input.left = !!(keys['arrowleft'] || keys['a']);
    input.right = !!(keys['arrowright'] || keys['d']);
    input.fire = !!(keys[' '] || input.mouseDown);
  };
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === 'm') {
      muted = !muted;
      world.muted = muted;
      return;
    }
    if (k === 'p' || k === 'escape') {
      if (world.state === 'play') world.state = 'pause';
      else if (world.state === 'pause') world.state = 'play';
      return;
    }
    if (k === 'e') {
      if (world.state === 'play') fireNova(world);
      return;
    }
    if (k === 'enter') {
      if (world.state === 'title' || world.state === 'gameover') {
        ensureAudio();
        startGame(world);
      }
      return;
    }
    keys[k] = true;
    updateKeys();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
    updateKeys();
  });
  const aimFromEvent = (e) => {
    const rect = canvas.getBoundingClientRect();
    input.aimX = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    input.aimY = ((e.clientY - rect.top) / rect.height) * VIEW_H;
  };
  canvas.addEventListener('mousemove', aimFromEvent);
  canvas.addEventListener('mousedown', (e) => {
    aimFromEvent(e);
    if (e.button === 2) {
      if (world.state === 'play') fireNova(world);
      return;
    }
    input.mouseDown = true;
    updateKeys();
    if (world.state === 'title' || world.state === 'gameover') {
      ensureAudio();
      startGame(world);
    }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
    updateKeys();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.state === 'play') world.state = 'pause';
  });

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    stepWorld(world, dt, input);
    renderWorld(ctx, world);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

if (typeof document !== 'undefined') boot();
