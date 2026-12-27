// Lists the artwork in public/dragons so the app knows which files exist.
//   public/dragons/Plant_Dragon.webp        -> thumbnail
//   public/dragons/Plant_Dragon_large.webp  -> detail view (optional)
import { readdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const target = new URL("src/data/images.json", root);
const ids = new Set(JSON.parse(await readFile(new URL("src/data/dragons.json", root), "utf8")).map((d) => d.id));
// Entries that point to a web address are kept; local ones are rebuilt from the folder.
const images = JSON.parse(await readFile(target, "utf8"));
for (const entry of Object.values(images)) {
  for (const size of ["thumb", "large"]) if (entry[size]?.startsWith("dragons/")) delete entry[size];
}

const unknown = [];
let found = 0;
for (const file of (await readdir(new URL("public/dragons/", root))).sort()) {
  const match = file.match(/^(.+?)(_large)?\.(webp|avif|png|jpe?g)$/i);
  if (!match) continue;
  if (!ids.has(match[1])) { unknown.push(file); continue; }
  (images[match[1]] ??= {})[match[2] ? "large" : "thumb"] = `dragons/${encodeURIComponent(file)}`;
  found++;
}
for (const id of Object.keys(images)) if (!Object.keys(images[id]).length) delete images[id];

await writeFile(target, JSON.stringify(images, null, 2) + "\n");
console.log(`${found} image files listed. ${ids.size - Object.values(images).filter((i) => i.thumb).length} dragons still have no thumbnail.`);
if (unknown.length) console.log(`No dragon has these ids, so they were skipped: ${unknown.join(", ")}`);
