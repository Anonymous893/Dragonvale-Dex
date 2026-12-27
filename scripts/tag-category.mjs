import fs from "node:fs/promises";
import path from "node:path";

const AVAILABILITY_CATEGORIES = [
  "Valentine's",
  "Easter",
  "Faire",
  "Paradise",
  "Camping",
  "Halloween",
  "Thanksgiving",
  "Christmas",
  "Other",
  "Permanent",
];

function normalizeKey(value) {
  return value
    .toLowerCase()
    .replace(/_dragon$/i, "")
    .replace(/\s+dragon$/i, "")
    .replace(/[^a-z0-9]/g, "");
}

async function main() {
  const [, , categoryArg, listPathArg] = process.argv;

  if (!categoryArg || !listPathArg) {
    console.error('Usage: node scripts/tag-category.mjs "<Category>" <list.txt>');
    process.exit(1);
  }

  if (!AVAILABILITY_CATEGORIES.includes(categoryArg)) {
    console.error(`Invalid category: "${categoryArg}". Allowed: ${AVAILABILITY_CATEGORIES.join(", ")}`);
    process.exit(1);
  }

  const category = categoryArg;
  const dragonsPath = path.resolve("src/data/dragons.json");
  const backupPath = path.resolve("src/data/dragons.backup.json");

  const dragons = JSON.parse(await fs.readFile(dragonsPath, "utf8"));
  const listText = await fs.readFile(path.resolve(listPathArg), "utf8");

  const index = new Map();
  for (const dragon of dragons) {
    for (const key of new Set([normalizeKey(dragon.id), normalizeKey(dragon.name)])) {
      const bucket = index.get(key) ?? [];
      bucket.push(dragon);
      index.set(key, bucket);
    }
  }

  const lines = listText
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*$/, "").trim())
    .filter(Boolean);

  await fs.writeFile(backupPath, JSON.stringify(dragons, null, 2) + "\n", "utf8");

  let added = 0;
  let alreadyTagged = 0;
  const unmatched = [];
  const ambiguous = [];

  for (const line of lines) {
    const matches = index.get(normalizeKey(line)) ?? [];
    if (matches.length === 0) {
      unmatched.push(line);
      continue;
    }
    if (matches.length > 1) {
      ambiguous.push({ line, matches: matches.map((m) => m.id) });
      continue;
    }

    const dragon = matches[0];
    const current = Array.isArray(dragon.availability) ? dragon.availability : [];
    if (current.includes(category)) {
      alreadyTagged += 1;
      continue;
    }

    dragon.availability = AVAILABILITY_CATEGORIES.filter(
      (c) => c === category || current.includes(c)
    );
    added += 1;
  }

  await fs.writeFile(dragonsPath, JSON.stringify(dragons, null, 2) + "\n", "utf8");

  console.log(`"${category}": added to ${added} dragon(s) (${alreadyTagged} already tagged).`);
  if (ambiguous.length) console.log("Ambiguous (skipped):", ambiguous);
  if (unmatched.length) console.log("Unmatched (skipped):", unmatched);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});