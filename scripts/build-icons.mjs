import sharp from "sharp";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const svg = readFileSync(join(root, "icons/logo.svg"));

const sizes = [16, 32, 48, 96, 128, 256];

for (const size of sizes) {
  const out = join(root, `icons/icon-${size}.png`);
  await sharp(svg, { density: 384 })
    .resize(size, size)
    .png()
    .toFile(out);
  console.log(`✓ icons/icon-${size}.png`);
}
