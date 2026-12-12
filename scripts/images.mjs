// Responsive image pipeline (static export has no image optimizer).
//
//   node scripts/images.mjs           → WebP sizes in public/_img/ + lib/imageManifest.json
//   node scripts/images.mjs --source  → also shrink oversized originals in public/images/ in place
//
// Runs before `next dev` and `next build` (predev / prebuild). Existing up-to-date files are
// skipped, so repeat runs take a second. lib/img.js reads the manifest to build srcset.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'public/images');
const OUT = path.join(ROOT, 'public/_img');
const MANIFEST = path.join(ROOT, 'lib/imageManifest.json');
const SKIP = /^(logo|formats|avatars|authors)\//; // icons and logos: small already, keep as they are
const WIDTHS = [480, 800, 1200, 1600];
const MAX_SOURCE = 2400; // long edge kept in the repo
const QUALITY = 72;

const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

const files = walk(SRC)
  .map((f) => path.relative(SRC, f).split(path.sep).join('/'))
  .filter((r) => /\.(jpe?g|png)$/i.test(r) && !SKIP.test(r));

if (process.argv.includes('--source')) {
  for (const rel of files) {
    const file = path.join(SRC, rel);
    const meta = await sharp(file).metadata();
    if (Math.max(meta.width, meta.height) <= MAX_SOURCE || meta.hasAlpha) continue;
    const before = fs.statSync(file).size;
    const buf = await sharp(file)
      .rotate()
      .resize({ width: MAX_SOURCE, height: MAX_SOURCE, fit: 'inside' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    fs.writeFileSync(file, buf);
    console.log(`source ${rel}: ${before >> 10}KB → ${buf.length >> 10}KB`);
  }
}

const manifest = {};
let made = 0;
for (const rel of files) {
  const file = path.join(SRC, rel);
  const meta = await sharp(file).rotate().metadata();
  const upright = meta.orientation >= 5;
  const w = upright ? meta.height : meta.width;
  const h = upright ? meta.width : meta.height;
  const widths = [...WIDTHS.filter((x) => x < w), Math.min(w, WIDTHS.at(-1))].filter((x, i, a) => a.indexOf(x) === i);
  manifest[rel] = [w, h, widths];
  const mtime = fs.statSync(file).mtimeMs;
  for (const width of widths) {
    const out = path.join(OUT, rel.replace(/\.\w+$/, `-${width}.webp`));
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= mtime) continue;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await sharp(file).rotate().resize({ width }).webp({ quality: QUALITY }).toFile(out);
    made++;
  }
}

const json = JSON.stringify(manifest, null, 0).replace(/\],"/g, '],\n"');
if (!fs.existsSync(MANIFEST) || fs.readFileSync(MANIFEST, 'utf8') !== json + '\n') fs.writeFileSync(MANIFEST, json + '\n');
console.log(`images: ${files.length} sources, ${made} sizes written`);
