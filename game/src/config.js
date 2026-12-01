// Orbital Orchard — sizes, colours and tuning constants in one place.
"use strict";

const CONFIG = {
  width: 960,
  height: 540,
  coreX: 480,
  coreY: 270,
  coreRadius: 34,
  droneRadius: 14,
  droneSpeed: 260,
  pelletSpeed: 520,
  pelletRadius: 4,
  fireInterval: 0.16,
  comboWindow: 2.5,
  closeRange: 150,
  startLives: 3,
  colours: {
    bg: "#101830",
    grid: "#1b2a52",
    core: "#7ee081",
    coreHurt: "#ff5a5a",
    drone: "#ffd166",
    pellet: "#fff3b0",
    driftmite: "#ff8fa3",
    looper: "#c77dff",
    brambleback: "#ff6b35",
    text: "#f4f6ff",
    dim: "#9fb3e8",
    accent: "#ffd166"
  },
  pestTypes: {
    driftmite: { radius: 10, speed: 92, hp: 1, score: 10 },
    looper: { radius: 12, speed: 70, hp: 2, score: 25 },
    brambleback: { radius: 18, speed: 42, hp: 4, score: 50 }
  }
};

function waveComposition(wave) {
  const total = 5 + wave * 2;
  const pests = [];
  for (let i = 0; i < total; i++) {
    if (wave >= 3 && i % 7 === 6) pests.push("brambleback");
    else if (wave >= 2 && i % 4 === 3) pests.push("looper");
    else pests.push("driftmite");
  }
  return pests;
}

function pestSpeedScale(wave) {
  return 1 + (wave - 1) * 0.08;
}
