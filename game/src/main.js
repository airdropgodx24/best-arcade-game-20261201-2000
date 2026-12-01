// Orbital Orchard — boot, tiny WebAudio bleeps and the game loop.
"use strict";

let audioCtx = null;

function beep(freq, seconds) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.value = 0.04;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + seconds);
  } catch (e) {
    // Sound is decoration; never let it break the game.
  }
}

(function boot() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  Input.attach(canvas);

  const params = new URLSearchParams(window.location.search);
  const seed = parseInt(params.get("seed") || "7", 10) || 7;
  const world = createWorld(seed);
  const frozen = applyShotState(world, params);
  if (frozen) {
    renderWorld(ctx, world);
    return;
  }

  canvas.addEventListener("mousedown", () => {
    if (world.mode === "title") startGame(world);
    else if (world.mode === "over") startGame(world);
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (world.mode === "title" && Input.firing) startGame(world);
    if (world.mode === "over" && Input.consumeRestart()) startGame(world);
    stepWorld(world, dt);
    renderWorld(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
