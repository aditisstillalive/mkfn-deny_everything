// Entry for make.fun "Deny Everything: The Golden Retriever Sofa Cushion Contest".
// The silent cartoon (proud retriever, gutted cushion, untouched law tag) is drawn by art/scene.ts and rendered to
// assets/entry.png during development; this program checks that picture against the gate
// (whole PNG, at most 1 MiB, at most 1024x1024) and writes it to /output/entry.png.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

const png = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "assets", "entry.png"));

// CRC-32 as PNG defines it, so a chunk damaged in the repository is caught before it ships.
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes: Buffer) => {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

// Walk the chunks: signature, IHDR first, every chunk whole with a good CRC, IDAT inflates, IEND last.
const SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!png.subarray(0, 8).equals(SIG)) throw new Error("not a PNG");
let off = 8, width = 0, height = 0, sawEnd = false, chunks = 0;
const idat: Buffer[] = [];
while (off < png.length) {
  const len = png.readUInt32BE(off), type = png.toString("ascii", off + 4, off + 8);
  if (off + 12 + len > png.length) throw new Error(`chunk ${type} is cut short`);
  if (chunks++ === 0 && type !== "IHDR") throw new Error("first chunk is not IHDR");
  if (crc32(png.subarray(off + 4, off + 8 + len)) !== png.readUInt32BE(off + 8 + len)) throw new Error(`bad CRC in ${type}`);
  const data = png.subarray(off + 8, off + 8 + len);
  if (type === "IHDR") { width = data.readUInt32BE(0); height = data.readUInt32BE(4); }
  if (type === "IDAT") idat.push(data);
  off += 12 + len;
  if (type === "IEND") { sawEnd = true; break; }
}
if (!sawEnd) throw new Error("no IEND chunk");
inflateSync(Buffer.concat(idat));
if (png.length > MAX_BYTES) throw new Error(`${png.length} bytes is over the 1 MiB gate`);
if (width > MAX_SIDE || height > MAX_SIDE) throw new Error(`${width}x${height} is over 1024x1024`);

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote entry.png ${width}x${height}, ${png.length} bytes`);
