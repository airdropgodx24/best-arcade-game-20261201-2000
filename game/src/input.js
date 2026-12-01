// Orbital Orchard — keyboard and mouse state, updated by listeners
// and read once per frame by the world step.
"use strict";

const Input = {
  keys: {},
  mouseX: CONFIG.width / 2,
  mouseY: CONFIG.height / 2,
  firing: false,
  restartPressed: false,

  attach(canvas) {
    const self = this;
    window.addEventListener("keydown", (e) => {
      self.keys[e.key.toLowerCase()] = true;
      if (e.key.toLowerCase() === "r") self.restartPressed = true;
      if (e.key === " ") { self.firing = true; e.preventDefault(); }
      if (e.key.indexOf("Arrow") === 0) e.preventDefault();
    });
    window.addEventListener("keyup", (e) => {
      self.keys[e.key.toLowerCase()] = false;
      if (e.key === " ") self.firing = false;
    });
    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      self.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
      self.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
    });
    canvas.addEventListener("mousedown", () => { self.firing = true; });
    window.addEventListener("mouseup", () => { self.firing = false; });
  },

  moveVector() {
    let dx = 0, dy = 0;
    if (this.keys["a"] || this.keys["arrowleft"]) dx -= 1;
    if (this.keys["d"] || this.keys["arrowright"]) dx += 1;
    if (this.keys["w"] || this.keys["arrowup"]) dy -= 1;
    if (this.keys["s"] || this.keys["arrowdown"]) dy += 1;
    const len = Math.hypot(dx, dy) || 1;
    return { x: dx / len, y: dy / len };
  },

  consumeRestart() {
    const was = this.restartPressed;
    this.restartPressed = false;
    return was;
  }
};
