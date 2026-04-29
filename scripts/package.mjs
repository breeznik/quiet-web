import archiver from "archiver";
import { createWriteStream } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { readFileSync } from "fs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));
const outPath = join(root, "..", `quiet-web-${manifest.version}.zip`);

const output = createWriteStream(outPath);
const archive = archiver("zip", { zlib: { level: 9 } });

output.on("close", () => {
  console.log(`✓ ${outPath} (${archive.pointer()} bytes)`);
});
archive.on("warning", (err) => console.warn(err));
archive.on("error", (err) => { throw err; });

archive.pipe(output);

const files = [
  "manifest.json",
  "background.js",
  "content.js",
  "popup.html",
  "popup.css",
  "popup.js"
];
for (const f of files) {
  archive.file(join(root, f), { name: f });
}
archive.directory(join(root, "icons/"), "icons", (entry) => {
  if (entry.name === "logo.svg") return false;
  if (entry.name.endsWith(".png")) return false;
  return entry;
});

archive.finalize();
