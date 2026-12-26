/**
 * Builds web-sized copies of the exhibition photos for the home page gallery.
 * The originals are 1800×2400 PNGs (3–6 MB each); the gallery needs ~720px.
 *
 *   node scripts/optimize-exhibits.mjs
 */
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const src = path.resolve("public/assets/from-no2fire");
const out = path.join(src, "web");
await mkdir(out, { recursive: true });

const files = (await readdir(src)).filter((f) => /^exhibit_\d+\.png$/.test(f)).sort();
for (const file of files) {
  const target = path.join(out, file.replace(/\.png$/, ".webp"));
  const info = await sharp(path.join(src, file)).resize(720, 960, { fit: "cover" }).webp({ quality: 78 }).toFile(target);
  console.log(`${file} -> web/${path.basename(target)} (${Math.round(info.size / 1024)} KB)`);
}
