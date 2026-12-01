// Orbital Orchard — hand-in program for make.fun best-arcade-game-20261201-2000.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit library. Runs on Node 22, standard library only.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = new URL(".", import.meta.url).pathname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outDir, { recursive: true });

// Empty the output directory in place. Never remove the directory itself:
// in the grader /output is a mounted volume and removing it fails.
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

for (const dir of ["game", "screenshots"]) {
  const src = join(root, dir);
  if (!existsSync(src)) throw new Error("missing " + dir);
  cpSync(src, join(outDir, dir), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000
});
writeFileSync(join(outDir, "dossier.json"), dossier);

const shots = readdirSync(join(outDir, "screenshots")).filter((n) => !n.startsWith("."));
if (shots.length < 3 || shots.length > 4) {
  throw new Error("expected 3 or 4 screenshots, found " + shots.length);
}

console.log("Orbital Orchard dossier written: " + dossier.length + " bytes, " + shots.length + " screenshots");
