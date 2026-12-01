// Orbital Orchard — canvas drawing: orchard core, drone, pests,
// pellets, particles, HUD and the title / game-over screens.
"use strict";

function drawBackground(ctx) {
  ctx.fillStyle = CONFIG.colours.bg;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.strokeStyle = CONFIG.colours.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x <= CONFIG.width; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CONFIG.height); ctx.stroke();
  }
  for (let y = 0; y <= CONFIG.height; y += 48) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CONFIG.width, y); ctx.stroke();
  }
}

function drawCore(ctx, world) {
  const hurt = world.coreFlash > 0;
  const pulse = 1 + Math.sin(world.time * 3) * 0.06;
  ctx.save();
  ctx.translate(CONFIG.coreX, CONFIG.coreY);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = hurt ? CONFIG.colours.coreHurt : CONFIG.colours.core;
  ctx.beginPath();
  ctx.arc(0, 0, CONFIG.coreRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#eaffea";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#1d4d2b";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CORE", 0, 0);
  ctx.restore();
}

function drawDrone(ctx, world) {
  const d = world.drone;
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.rotate(d.angle);
  ctx.fillStyle = CONFIG.colours.drone;
  ctx.beginPath();
  ctx.moveTo(18, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a4d00";
  ctx.fillRect(8, -3, 14, 6);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,209,102,0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(d.x, d.y, CONFIG.closeRange, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPest(ctx, pest) {
  const colour = pest.flash > 0 ? "#ffffff" : CONFIG.colours[pest.type];
  ctx.fillStyle = colour;
  ctx.strokeStyle = "#0b1020";
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (pest.type === "driftmite") {
    ctx.arc(pest.x, pest.y, pest.radius, 0, Math.PI * 2);
  } else if (pest.type === "looper") {
    ctx.ellipse(pest.x, pest.y, pest.radius + 3, pest.radius - 3, pest.wobble, 0, Math.PI * 2);
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + pest.wobble * 0.2;
      const px = pest.x + Math.cos(a) * pest.radius;
      const py = pest.y + Math.sin(a) * pest.radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.fill(); ctx.stroke();
  if (pest.maxHp > 1) {
    ctx.fillStyle = "#0b1020";
    ctx.fillRect(pest.x - pest.radius, pest.y - pest.radius - 10, pest.radius * 2, 4);
    ctx.fillStyle = "#7ee081";
    ctx.fillRect(pest.x - pest.radius, pest.y - pest.radius - 10, (pest.radius * 2 * pest.hp) / pest.maxHp, 4);
  }
}

function drawHud(ctx, world) {
  ctx.fillStyle = CONFIG.colours.text;
  ctx.textBaseline = "top";
  // Wave, top-left corner.
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("WAVE " + Math.max(1, world.wave), 16, 12);
  // Score, top-centre, with the combo meter beneath it.
  ctx.textAlign = "center";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText("SCORE " + world.score, CONFIG.width / 2, 10);
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillStyle = CONFIG.colours.accent;
  ctx.fillText("x" + world.multiplier + " COMBO " + world.combo, CONFIG.width / 2, 46);
  ctx.fillStyle = "#24365f";
  ctx.fillRect(CONFIG.width / 2 - 90, 70, 180, 8);
  ctx.fillStyle = CONFIG.colours.accent;
  const frac = Math.max(0, Math.min(1, world.comboTimer / CONFIG.comboWindow));
  ctx.fillRect(CONFIG.width / 2 - 90, 70, 180 * frac, 8);
  // Lives, top-right corner, as orchard hearts.
  ctx.textAlign = "right";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillStyle = CONFIG.colours.text;
  ctx.fillText("LIVES " + Math.max(0, world.lives), CONFIG.width - 16, 12);
  for (let i = 0; i < Math.max(0, world.lives); i++) {
    ctx.fillStyle = "#ff5a5a";
    ctx.beginPath();
    ctx.arc(CONFIG.width - 24 - i * 26, 52, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = "rgba(11,16,32,0.72)";
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = "center";
  ctx.fillStyle = CONFIG.colours.accent;
  ctx.font = "bold 52px system-ui, sans-serif";
  ctx.fillText("ORBITAL ORCHARD", CONFIG.width / 2, 150);
  ctx.fillStyle = CONFIG.colours.text;
  ctx.font = "20px system-ui, sans-serif";
  ctx.fillText("Guard the orchard core. WASD moves, mouse aims, click fires.", CONFIG.width / 2, 200);
  ctx.fillText("Kill pests up close to keep your combo burning. Do not let them reach the CORE.", CONFIG.width / 2, 230);
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText("CLICK OR PRESS SPACE TO START", CONFIG.width / 2, 300);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = "rgba(11,16,32,0.78)";
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ff5a5a";
  ctx.font = "bold 52px system-ui, sans-serif";
  ctx.fillText("GAME OVER", CONFIG.width / 2, 150);
  ctx.fillStyle = CONFIG.colours.text;
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText("FINAL SCORE " + world.score, CONFIG.width / 2, 210);
  ctx.font = "20px system-ui, sans-serif";
  ctx.fillText("Waves survived: " + world.wave, CONFIG.width / 2, 250);
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillText("PRESS R OR CLICK TO RESTART", CONFIG.width / 2, 310);
}

function renderWorld(ctx, world) {
  drawBackground(ctx);
  drawCore(ctx, world);
  for (const p of world.particles) {
    ctx.fillStyle = p.colour;
    ctx.globalAlpha = Math.max(0, p.life / 0.45);
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = CONFIG.colours.pellet;
  for (const pel of world.pellets) {
    ctx.beginPath();
    ctx.arc(pel.x, pel.y, CONFIG.pelletRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const pest of world.pests) drawPest(ctx, pest);
  drawDrone(ctx, world);
  drawHud(ctx, world);
  if (world.mode === "title") drawTitle(ctx, world);
  if (world.mode === "over") drawGameOver(ctx, world);
}
