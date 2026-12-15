// Development-only rasteriser: builds the SVG scene and renders it at 1024x1024 with sharp (libvips + librsvg),
// writing art/scene.svg and assets/entry.png. The entry itself (main.ts) only ships the PNG.
// usage: SHARP=/path/to/node_modules/sharp node art/render.ts
import { writeFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildScene } from "./scene.ts";

const here = dirname(fileURLToPath(import.meta.url));
const svg = buildScene();
writeFileSync(join(here, "scene.svg"), svg);

// sharp is a dev tool outside this repo; SHARP names its package folder.
const sharp = createRequire(import.meta.url)(process.env.SHARP ?? "sharp");
const out = join(here, "..", "assets", "entry.png");
await sharp(Buffer.from(svg), { density: 72 })
  .resize(1024, 1024)
  .flatten({ background: "#ffffff" })
  .png({ compressionLevel: 9, palette: false })
  .toFile(out);
console.log(`wrote ${out} (${statSync(out).size} bytes)`);
