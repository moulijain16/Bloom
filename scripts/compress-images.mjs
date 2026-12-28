// Converts every PNG in public/images to a smaller WebP and deletes the PNG.
import sharp from "sharp";
import fs from "fs";
import path from "path";

const root = "public/images";
const MAX_WIDTH = 1200;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

for (const file of walk(root)) {
  if (!file.toLowerCase().endsWith(".png")) continue;
  const out = file.replace(/\.png$/i, ".webp");
  const before = fs.statSync(file).size;
  await sharp(file)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(out);
  const after = fs.statSync(out).size;
  fs.unlinkSync(file);
  console.log(
    `${path.basename(file)}: ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`
  );
}