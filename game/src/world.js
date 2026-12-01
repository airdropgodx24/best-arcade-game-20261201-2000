// Orbital Orchard — world state: drone, pellets, pests, waves,
// collisions, combo scoring and lives. One step per frame.
"use strict";

function createWorld(seed) {
  const rng = makeRandom(seed || 1);
  const world = {
    rng,
    mode: "title", // title | play | over
    score: 0,
    lives: CONFIG.startLives,
    wave: 0,
    combo: 0,
    comboTimer: 0,
    multiplier: 1,
    time: 0,
    coreFlash: 0,
    drone: { x: CONFIG.coreX, y: CONFIG.coreY + 110, angle: -Math.PI / 2, fireCooldown: 0 },
    pellets: [],
    pests: [],
    particles: [],
    spawnQueue: [],
    spawnTimer: 0,
    message: ""
  };
  return world;
}

function startGame(world) {
  world.mode = "play";
  world.score = 0;
  world.lives = CONFIG.startLives;
  world.wave = 0;
  world.combo = 0;
  world.comboTimer = 0;
  world.multiplier = 1;
  world.time = 0;
  world.pellets.length = 0;
  world.pests.length = 0;
  world.particles.length = 0;
  world.drone.x = CONFIG.coreX;
  world.drone.y = CONFIG.coreY + 110;
  nextWave(world);
}

function nextWave(world) {
  world.wave += 1;
  world.spawnQueue = waveComposition(world.wave).slice();
  world.spawnTimer = 0.4;
  world.message = "WAVE " + world.wave;
}

function spawnPest(world, type) {
  const spec = CONFIG.pestTypes[type];
  const edge = Math.floor(world.rng.next() * 4);
  let x, y;
  if (edge === 0) { x = world.rng.range(0, CONFIG.width); y = -24; }
  else if (edge === 1) { x = CONFIG.width + 24; y = world.rng.range(0, CONFIG.height); }
  else if (edge === 2) { x = world.rng.range(0, CONFIG.width); y = CONFIG.height + 24; }
  else { x = -24; y = world.rng.range(0, CONFIG.height); }
  world.pests.push({
    type, x, y,
    radius: spec.radius,
    hp: spec.hp,
    maxHp: spec.hp,
    speed: spec.speed * pestSpeedScale(world.wave),
    score: spec.score,
    wobble: world.rng.range(0, Math.PI * 2),
    flash: 0
  });
}

function firePellet(world) {
  const d = world.drone;
  const dx = Input.mouseX - d.x;
  const dy = Input.mouseY - d.y;
  const len = Math.hypot(dx, dy) || 1;
  world.pellets.push({
    x: d.x + (dx / len) * 18,
    y: d.y + (dy / len) * 18,
    vx: (dx / len) * CONFIG.pelletSpeed,
    vy: (dy / len) * CONFIG.pelletSpeed
  });
}

function burst(world, x, y, colour) {
  for (let i = 0; i < 8; i++) {
    const a = world.rng.range(0, Math.PI * 2);
    const s = world.rng.range(40, 150);
    world.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.45, colour });
  }
}

function awardKill(world, pest) {
  const dist = Math.hypot(pest.x - world.drone.x, pest.y - world.drone.y);
  world.combo += 1;
  // Close-range kills keep the combo alive twice as long: risk pays.
  world.comboTimer = dist <= CONFIG.closeRange ? CONFIG.comboWindow * 2 : CONFIG.comboWindow;
  world.multiplier = Math.min(8, 1 + Math.floor(world.combo / 4));
  world.score += pest.score * world.multiplier;
}

function stepWorld(world, dt) {
  world.time += dt;
  if (world.coreFlash > 0) world.coreFlash -= dt;
  for (const p of world.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);

  if (world.mode !== "play") return;

  // Drone movement and aim.
  const mv = Input.moveVector();
  world.drone.x += mv.x * CONFIG.droneSpeed * dt;
  world.drone.y += mv.y * CONFIG.droneSpeed * dt;
  world.drone.x = Math.max(16, Math.min(CONFIG.width - 16, world.drone.x));
  world.drone.y = Math.max(16, Math.min(CONFIG.height - 16, world.drone.y));
  world.drone.angle = Math.atan2(Input.mouseY - world.drone.y, Input.mouseX - world.drone.x);

  // Firing.
  world.drone.fireCooldown -= dt;
  if (Input.firing && world.drone.fireCooldown <= 0) {
    firePellet(world);
    world.drone.fireCooldown = CONFIG.fireInterval;
    if (typeof beep === "function") beep(880, 0.04);
  }

  // Combo decay.
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) { world.combo = 0; world.multiplier = 1; }
  }

  // Spawning.
  if (world.spawnQueue.length > 0) {
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnPest(world, world.spawnQueue.shift());
      world.spawnTimer = Math.max(0.35, 1.1 - world.wave * 0.06);
    }
  } else if (world.pests.length === 0) {
    nextWave(world);
  }

  // Pellets.
  for (const pel of world.pellets) {
    pel.x += pel.vx * dt;
    pel.y += pel.vy * dt;
  }
  world.pellets = world.pellets.filter((pel) =>
    pel.x > -20 && pel.x < CONFIG.width + 20 && pel.y > -20 && pel.y < CONFIG.height + 20);

  // Pests march on the core; loopers weave as they come.
  for (const pest of world.pests) {
    pest.wobble += dt * 3;
    if (pest.flash > 0) pest.flash -= dt;
    let dx = CONFIG.coreX - pest.x;
    let dy = CONFIG.coreY - pest.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    if (pest.type === "looper") {
      const px = -dy, py = dx;
      const weave = Math.sin(pest.wobble) * 0.55;
      dx += px * weave; dy += py * weave;
      const n = Math.hypot(dx, dy) || 1;
      dx /= n; dy /= n;
    }
    pest.x += dx * pest.speed * dt;
    pest.y += dy * pest.speed * dt;
  }

  // Pellet hits.
  for (const pel of world.pellets) {
    for (const pest of world.pests) {
      if (pest.hp <= 0) continue;
      if (Math.hypot(pel.x - pest.x, pel.y - pest.y) <= pest.radius + CONFIG.pelletRadius) {
        pest.hp -= 1;
        pest.flash = 0.12;
        pel.x = -9999;
        if (pest.hp <= 0) {
          awardKill(world, pest);
          burst(world, pest.x, pest.y, CONFIG.colours[pest.type]);
          if (typeof beep === "function") beep(520, 0.06);
        }
        break;
      }
    }
  }
  world.pellets = world.pellets.filter((pel) => pel.x > -100);
  world.pests = world.pests.filter((pest) => pest.hp > 0);

  // Pests reaching the core cost a life.
  for (const pest of world.pests) {
    if (Math.hypot(pest.x - CONFIG.coreX, pest.y - CONFIG.coreY) <= CONFIG.coreRadius + pest.radius) {
      pest.hp = 0;
      world.lives -= 1;
      world.coreFlash = 0.6;
      world.combo = 0;
      world.multiplier = 1;
      burst(world, CONFIG.coreX, CONFIG.coreY, CONFIG.colours.coreHurt);
      if (typeof beep === "function") beep(160, 0.18);
      if (world.lives <= 0) {
        world.mode = "over";
        world.message = "GAME OVER";
      }
    }
  }
  world.pests = world.pests.filter((pest) => pest.hp > 0);
}
