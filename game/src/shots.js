// Orbital Orchard — deterministic screenshot states.
// ?shot=start|play|end&seed=1 freezes a representative frame so the
// maker can capture honest screenshots of the game's own code.
"use strict";

function applyShotState(world, params) {
  const shot = params.get("shot");
  if (!shot) return false;
  const seed = parseInt(params.get("seed") || "1", 10) || 1;
  world.rng = makeRandom(seed);

  if (shot === "start") {
    world.mode = "title";
    world.score = 0;
    world.lives = CONFIG.startLives;
    world.wave = 1;
    spawnPest(world, "driftmite");
    spawnPest(world, "looper");
    return true;
  }

  if (shot === "play") {
    startGame(world);
    world.wave = 3;
    world.score = 1250;
    world.combo = 9;
    world.multiplier = 3;
    world.comboTimer = CONFIG.comboWindow * 0.8;
    world.lives = 2;
    world.pests.length = 0;
    world.spawnQueue.length = 0;
    const types = ["driftmite", "looper", "brambleback", "driftmite", "looper", "driftmite"];
    for (const t of types) spawnPest(world, t);
    // Step the world briefly so the frame shows action, not spawn points.
    Input.mouseX = CONFIG.coreX + 120;
    Input.mouseY = CONFIG.coreY - 60;
    for (let i = 0; i < 90; i++) stepWorld(world, 1 / 60);
    world.score = 1250;
    world.lives = 2;
    return true;
  }

  if (shot === "end") {
    startGame(world);
    world.mode = "over";
    world.score = 4820;
    world.wave = 6;
    world.lives = 0;
    world.pests.length = 0;
    world.spawnQueue.length = 0;
    spawnPest(world, "driftmite");
    return true;
  }

  return false;
}
