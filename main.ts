// Reindeer Napping — wordless Christmas Eve picture entry.
//
// The joke: Santa's reindeer is sprawled fast asleep in the snow, using
// the gift sack as a pillow, harness only half buckled on and dangling,
// while the loaded sleigh waits and Santa facepalms in the background.
// No words, letters, signs, or speech bubbles anywhere in the picture.
//
// This program copies the bundled 1024x1024 PNG asset (asset.png, beside
// this file) to $MAKEFUN_OUTPUT_DIR/entry.png using only the Node.js
// standard library. It throws if MAKEFUN_OUTPUT_DIR is unset, creates
// the output directory recursively (never removing it), and makes the
// output file readable (0644).
import { copyFileSync, mkdirSync, chmodSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}

const here = dirname(fileURLToPath(import.meta.url));
const assetPath = join(here, "asset.png");
const bytes = readFileSync(assetPath);

// Sanity-check the asset before writing: PNG signature, 1024x1024 IHDR
// dimensions, and the 1 MiB size limit.
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
for (let i = 0; i < pngSignature.length; i++) {
  if (bytes[i] !== pngSignature[i]) {
    throw new Error("asset.png is not a PNG file");
  }
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`asset.png must be 1024x1024, got ${width}x${height}`);
}
if (bytes.length > 1024 * 1024) {
  throw new Error(`asset.png exceeds 1 MiB: ${bytes.length} bytes`);
}

mkdirSync(outDir, { recursive: true });
try {
  chmodSync(outDir, 0o755);
} catch {
  // The output directory may be root-owned at grading time; a failed
  // chmod on it must never fail the run.
}

const outPath = join(outDir, "entry.png");
copyFileSync(assetPath, outPath);
chmodSync(outPath, 0o644);
console.log(`wrote ${outPath} (${width}x${height}, ${bytes.length} bytes)`);
