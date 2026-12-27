import { describe, expect, it } from "vitest";
import original from "../data/dragons.json";
import { roster } from "../data/roster";
import type { Dragon } from "../types";
import { canBeRift, filterDragons, NO_FILTERS, NOT_SET, tallyRegular, tallyRift } from "./browse";
import {
  addDragon, applyRoster, buildDragons, emptySave, exportSave, loadSave, mergeSaves,
  parseImport, resetDetails, STORAGE_KEY, updateDragon, writeSave, type Save,
} from "./collection";

const find = (save: Save, id: string) => buildDragons(save).find((d) => d.id === id) as Dragon;
const readBackup = (value: unknown) => {
  const file = parseImport(typeof value === "string" ? value : JSON.stringify(value));
  if (file.kind !== "backup") throw new Error("expected a backup");
  return file.save;
};
function memoryStorage(entries: Record<string, string>) {
  const map = new Map(Object.entries(entries));
  return { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) } as unknown as Storage;
}

describe("roster", () => {
  it("has the full dataset with the requested ownership defaults", () => {
    expect(roster).toHaveLength(992);
    for (const d of roster) {
      const rift = d.dragonType === "rift-exclusive";
      expect([d.regularOwned, d.riftOwned, d.breeding]).toEqual([!rift, rift, false]);
    }
  });
  it("shows the dataset's Winter tag as Christmas", () => {
    expect(roster.filter((d) => d.availability.includes("Christmas"))).toHaveLength(115);
  });
  it("keeps Rift eligibility separate from Rift-exclusive", () => {
    expect(roster.filter((d) => d.dragonType === "rift-exclusive")).toHaveLength(37);
    expect(roster.filter(canBeRift)).toHaveLength(956);
  });
  it("counts progress against dragons that can be owned in each park", () => {
    expect(tallyRegular(roster)).toEqual({ owned: 955, total: 955 });
    expect(tallyRift(roster)).toEqual({ owned: 37, total: 956 });
  });
});

describe("editing", () => {
  it("changes one status without touching the others", () => {
    const save = updateDragon(emptySave(), "Abyss_Dragon", { breeding: true });
    expect(find(save, "Abyss_Dragon")).toMatchObject({ regularOwned: true, riftOwned: false, breeding: true });
  });
  it("stores only real changes and forgets reverted ones", () => {
    let save = updateDragon(emptySave(), "Abyss_Dragon", { riftOwned: true, level: 12 });
    expect(save.edits).toEqual({ Abyss_Dragon: { riftOwned: true, level: 12 } });
    save = updateDragon(save, "Abyss_Dragon", { riftOwned: false, level: null });
    expect(save.edits).toEqual({});
  });
  it("resets details but keeps progress", () => {
    let save = updateDragon(emptySave(), "Abyss_Dragon", { name: "Oops", elements: ["fire"], riftOwned: true, notes: "mine" });
    save = resetDetails(save, "Abyss_Dragon");
    expect(save.edits).toEqual({ Abyss_Dragon: { riftOwned: true, notes: "mine" } });
  });
});

describe("backups", () => {
  it("restores exactly what was exported", () => {
    let save = updateDragon(emptySave(), "Abyss_Dragon", { availability: ["Halloween", "Christmas"], favorite: true });
    save = addDragon(save, { name: "Testy", elements: ["fire"] }).save;
    expect(readBackup(exportSave(save))).toEqual(save);
  });
  it("combines event tags instead of replacing them", () => {
    const mine = updateDragon(emptySave(), "Abyss_Dragon", { availability: ["Easter"], notes: "keep" });
    const theirs = updateDragon(emptySave(), "Abyss_Dragon", { availability: ["Halloween"] });
    expect(find(mergeSaves(mine, theirs), "Abyss_Dragon")).toMatchObject({ availability: ["Easter", "Halloween"], notes: "keep" });
  });
  it("updates details from a dragon list without touching progress", () => {
    const save = updateDragon(emptySave(), "Abyss_Dragon", { riftOwned: true, availability: ["Easter"] });
    const file = parseImport(JSON.stringify([
      { ...original.find((d) => d.id === "Abyss_Dragon"), availability: ["Halloween"], breedingHint: "New hint" },
      { ...original[0], id: "Brand_New_Dragon", name: "Brand New" },
    ]));
    if (file.kind !== "roster") throw new Error("expected a roster");
    const next = applyRoster(save, file.records);
    expect(find(next, "Abyss_Dragon")).toMatchObject({ riftOwned: true, availability: ["Easter", "Halloween"], breedingHint: "New hint" });
    expect(find(next, "Brand_New_Dragon").custom).toBe(true);
    expect(buildDragons(next)).toHaveLength(993);
  });
  it.each(["nope", "{}", "[]", '[{"id":1}]'])("rejects %s", (text) => {
    expect(() => parseImport(text)).toThrow("nothing was changed");
  });
});

describe("older versions", () => {
  const v3Plant = {
    id: "plant", name: "Plant Dragon", elements: ["Plant"], breedingHint: "Breed two dragons that provide the Plant element.",
    availability: ["Permanent"], imageRef: "", regularOwned: false, riftOwned: true, breeding: true, favorite: true, notes: "hi",
  };
  it("matches v3 dragons to the roster and keeps progress", () => {
    const save = readBackup([v3Plant]);
    expect(save.custom).toEqual([]);
    expect(find(save, "Plant_Dragon")).toMatchObject({
      name: "Plant", elements: ["plant"], regularOwned: false, riftOwned: true, breeding: true, favorite: true, notes: "hi",
    });
  });
  it("keeps event tags that v3 dropped from the original file", () => {
    const zumi = { ...v3Plant, id: "Zumi_Dragon", name: "Zumi", availability: [] };
    expect(find(readBackup([zumi]), "Zumi_Dragon").availability).toEqual(["Christmas"]);
  });
  it("reads v1 status and v2 image fields", () => {
    const save = readBackup([{ id: "fire", name: "Fire Dragon", elements: ["Fire"], status: "Breeding", imageUrl: "a.webp", availability: "Regular" }]);
    expect(find(save, "Fire_Dragon")).toMatchObject({ regularOwned: false, breeding: true, imageRef: "a.webp", availability: ["Permanent"] });
  });
  it("keeps dragons the roster doesn't have", () => {
    expect(readBackup([{ ...v3Plant, id: "mine-1", name: "My Own" }]).custom[0]).toMatchObject({ id: "mine-1", name: "My Own", custom: true });
  });
  it("upgrades from browser storage", () => {
    const { save, notice } = loadSave(memoryStorage({ "dragonvale-dex-v3": JSON.stringify([v3Plant]) }));
    expect(find(save, "Plant_Dragon").riftOwned).toBe(true);
    expect(notice).toMatch("brought over");
  });
  it("saves a copy of data it can't read", () => {
    const storage = memoryStorage({ [STORAGE_KEY]: "{broken" });
    expect(loadSave(storage).notice).toMatch("unreadable");
    writeSave(emptySave(), storage);
    expect(storage.getItem(`${STORAGE_KEY}-unreadable`)).toBe("{broken");
  });
});

it("combines filters", () => {
  const shown = filterDragons(roster, { ...NO_FILTERS, query: "ghost", type: "ghostly", element: "plant", status: "regular" });
  expect(shown.length).toBeGreaterThan(0);
  expect(shown.every((d) => d.elements.includes("plant") && d.dragonType === "ghostly")).toBe(true);
  expect(filterDragons(roster, { ...NO_FILTERS, availability: NOT_SET })).toHaveLength(877);
});
