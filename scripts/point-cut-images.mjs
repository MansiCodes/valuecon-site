import fs from "node:fs";
import path from "node:path";

const cat = "public/assets/products/catalog";
const gen = "src/data/catalogue.generated.ts";
let s = fs.readFileSync(gen, "utf8");
let hits = 0;
s = s.replace(/"(\/assets\/products\/catalog\/[^"]+\.webp)"/g, (m, p) => {
  const name = path.basename(p);
  if (name.includes(".cut.")) return m;
  const cut = name.replace(/\.webp$/, ".cut.webp");
  if (fs.existsSync(path.join(cat, cut))) {
    hits += 1;
    return `"/assets/products/catalog/${cut}"`;
  }
  return m;
});
fs.writeFileSync(gen, s);
console.log("catalogue paths updated", hits);
console.log(
  "cable-ish",
  fs.readdirSync(cat).filter((f) => /fire-survival|unarmoured|cable/i.test(f) && f.includes(".cut.")).slice(0, 15)
);
