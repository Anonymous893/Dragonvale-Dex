import { roster } from "../data/roster";
import type { Dragon, DragonFields } from "../types";
import { isObject, toAvailability, toElements, toFields, toSource, type Json } from "./normalize";

export const SAVE_VERSION = 4;

/**
 * What gets saved: only the differences from the built-in roster, plus dragons
 * the person added. Roster updates therefore never touch collection progress.
 */
export type Save = {
  version: number;
  edits: Record<string, Partial<DragonFields>>;
  custom: Dragon[];
};

export const emptySave = (): Save => ({ version: SAVE_VERSION, edits: {}, custom: [] });

const rosterById = new Map(roster.map((d) => [d.id, d]));
const nameKey = (name: string) => name.toLowerCase().replace(/\bdragon\b/g, "").replace(/[^a-z0-9]+/g, "");
const rosterByName = new Map(roster.map((d) => [nameKey(d.name), d]));

const BLANK: DragonFields = {
  name: "Unnamed",
  elements: [],
  breedingHint: "",
  availability: [],
  dragonType: "standard",
  imageRef: "",
  imageLargeRef: "",
  regularOwned: false,
  riftOwned: false,
  breeding: false,
  favorite: false,
  notes: "",
  level: null,
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Drops every field that matches the roster, so only real edits are stored. */
function onlyChanges(base: Dragon, fields: Partial<DragonFields>): Partial<DragonFields> {
  return Object.fromEntries(
    Object.entries(fields).filter(([key, value]) => !same(value, base[key as keyof DragonFields])),
  );
}

function withEdit(edits: Save["edits"], base: Dragon, fields: Partial<DragonFields>): Save["edits"] {
  const { [base.id]: _previous, ...rest } = edits;
  const changes = onlyChanges(base, fields);
  return Object.keys(changes).length ? { ...rest, [base.id]: changes } : rest;
}

export function buildDragons(save: Save): Dragon[] {
  const fromRoster = roster.map((d) => (Object.hasOwn(save.edits, d.id) ? { ...d, ...save.edits[d.id] } : d));
  return [...fromRoster, ...save.custom].sort((a, b) => a.name.localeCompare(b.name));
}

export function updateDragon(save: Save, id: string, patch: Partial<DragonFields>): Save {
  const base = rosterById.get(id);
  if (!base) return { ...save, custom: save.custom.map((d) => (d.id === id ? { ...d, ...patch } : d)) };
  return { ...save, edits: withEdit(save.edits, base, { ...save.edits[id], ...patch }) };
}

/** Puts reference details back to the roster's values. Collection progress and notes stay. */
export function resetDetails(save: Save, id: string): Save {
  const base = rosterById.get(id);
  if (!base) return save;
  const { name, elements, breedingHint, availability, dragonType, imageRef, imageLargeRef } = base;
  return updateDragon(save, id, { name, elements, breedingHint, availability, dragonType, imageRef, imageLargeRef });
}

export function addDragon(save: Save, fields: Partial<DragonFields>): { save: Save; id: string } {
  const id = `custom-${crypto.randomUUID()}`;
  const dragon: Dragon = { ...BLANK, ...fields, id, source: null, custom: true };
  return { save: { ...save, custom: [...save.custom, dragon] }, id };
}

export const removeCustom = (save: Save, id: string): Save => ({
  ...save,
  custom: save.custom.filter((d) => d.id !== id),
});

// ---------------------------------------------------------------- reading files

const LEGACY_FILLER_HINTS = [
  /^Add a (short|breeding) hint/,
  /^Breed two dragons that provide the \w+ element\.$/,
  /^Rainbow dragons have special breeding requirements/,
];

/** Versions 1 to 3 stored a plain list with a full copy of every dragon. */
function readLegacyList(list: Json[]): Save {
  let save = emptySave();
  for (const raw of list) {
    const fields = toFields(raw);
    // Version 1 had one status instead of separate checkboxes.
    if (typeof raw.status === "string") {
      fields.regularOwned ??= raw.status === "Owned";
      fields.breeding ??= raw.status === "Breeding";
    }
    if (LEGACY_FILLER_HINTS.some((filler) => filler.test(fields.breedingHint ?? ""))) delete fields.breedingHint;

    const base = rosterById.get(String(raw.id)) ?? rosterByName.get(nameKey(String(raw.name ?? "")));
    if (!base) {
      const { id, ...rest } = { id: String(raw.id ?? ""), ...fields };
      const dragon: Dragon = { ...BLANK, ...rest, id: id || `custom-${crypto.randomUUID()}`, source: null, custom: true };
      save = { ...save, custom: [...save.custom.filter((d) => d.id !== dragon.id), dragon] };
      continue;
    }
    // The old app could not edit names or elements, so the roster's are better.
    delete fields.name;
    delete fields.elements;
    // Blank or "Other" was only ever a stand-in for "not known".
    if (!fields.breedingHint) delete fields.breedingHint;
    if (!fields.imageRef) delete fields.imageRef;
    if (!fields.availability?.length || same(fields.availability, ["Other"])) delete fields.availability;
    save = { ...save, edits: withEdit(save.edits, base, fields) };
  }
  return save;
}

function readSave(raw: Json): Save {
  const save = emptySave();
  if (isObject(raw.edits)) {
    for (const [id, value] of Object.entries(raw.edits)) {
      if (!isObject(value) || id === "__proto__") continue;
      const base = rosterById.get(id);
      const fields = toFields(value);
      // Edits for a dragon this roster lacks are kept, in case a later roster has it.
      if (base) save.edits = withEdit(save.edits, base, fields);
      else save.edits[id] = fields;
    }
  }
  if (Array.isArray(raw.custom)) {
    const seen = new Set<string>();
    for (const item of raw.custom.filter(isObject)) {
      const id = String(item.id ?? "") || `custom-${crypto.randomUUID()}`;
      if (rosterById.has(id) || seen.has(id)) continue;
      seen.add(id);
      save.custom.push({ ...BLANK, ...toFields(item), id, source: toSource(item.source), custom: true });
    }
  }
  return save;
}

export type ImportFile = { kind: "backup"; save: Save } | { kind: "roster"; records: Json[] };

/** Accepts current backups, backups from older versions, and roster files shaped like dragons.json. */
export function parseImport(text: string): ImportFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON, so nothing was changed.");
  }
  if (isObject(data) && isObject(data.edits)) return { kind: "backup", save: readSave(data) };
  if (Array.isArray(data) && data.length && data.every((d) => isObject(d) && typeof d.name === "string")) {
    const records = data as Json[];
    if (records.every((d) => isObject(d.source))) return { kind: "roster", records };
    return { kind: "backup", save: readLegacyList(records) };
  }
  throw new Error("That file isn't a DragonVale Dex backup or dragon list, so nothing was changed.");
}

/** Adds a backup on top of the current collection. The backup wins, except that event tags are combined. */
export function mergeSaves(current: Save, incoming: Save): Save {
  const edits = { ...current.edits };
  for (const [id, fields] of Object.entries(incoming.edits)) {
    const mine = edits[id]?.availability;
    const merged = { ...edits[id], ...fields };
    if (mine && fields.availability) merged.availability = toAvailability([...mine, ...fields.availability]);
    edits[id] = merged;
  }
  const incomingIds = new Set(incoming.custom.map((d) => d.id));
  return { ...current, edits, custom: [...current.custom.filter((d) => !incomingIds.has(d.id)), ...incoming.custom] };
}

/** Updates reference details from a dragon list. Ownership, notes, and levels are left alone. */
export function applyRoster(save: Save, records: Json[]): Save {
  let next = save;
  const byId = new Map(buildDragons(save).map((d) => [d.id, d]));
  for (const raw of records) {
    const id = String(raw.id ?? "");
    const fields = toFields(raw);
    const existing = byId.get(id);
    if (!existing) {
      if (!id) continue;
      const dragon: Dragon = { ...BLANK, ...fields, id, source: toSource(raw.source), custom: true };
      byId.set(id, dragon);
      next = { ...next, custom: [...next.custom, dragon] };
      continue;
    }
    const patch: Partial<DragonFields> = {
      availability: toAvailability([...existing.availability, ...(fields.availability ?? [])]),
    };
    if (fields.dragonType) patch.dragonType = fields.dragonType;
    if (toElements(raw.elements).length) patch.elements = toElements(raw.elements);
    if (fields.breedingHint) patch.breedingHint = fields.breedingHint;
    if (fields.imageRef) patch.imageRef = fields.imageRef;
    if (fields.imageLargeRef) patch.imageLargeRef = fields.imageLargeRef;
    next = updateDragon(next, id, patch);
  }
  return next;
}

export const exportSave = (save: Save) =>
  JSON.stringify({ app: "dragonvale-dex", ...save, exportedAt: new Date().toISOString() }, null, 2);

// ---------------------------------------------------------------- localStorage

export const STORAGE_KEY = "dragonvale-dex-v4";
const LEGACY_KEYS = ["dragonvale-dex-v3", "dragonvale-dex-v2", "dragonvale-dex-v1"];

export type LoadResult = { save: Save; notice: string | null };

/** Older keys are read but never changed or removed. */
export function loadSave(storage: Storage = localStorage): LoadResult {
  let problem: string | null = null;
  for (const key of [STORAGE_KEY, ...LEGACY_KEYS]) {
    const text = storage.getItem(key);
    if (!text) continue;
    try {
      const file = parseImport(text);
      if (file.kind === "backup") {
        const upgraded = key === STORAGE_KEY ? null : "Your collection from the earlier version was brought over.";
        return { save: file.save, notice: problem ?? upgraded };
      }
    } catch {
      // Keep the unreadable copy so the next save doesn't destroy it.
      storage.setItem(`${key}-unreadable`, text);
      problem = `Saved data couldn't be read. A copy was kept in this browser as "${key}-unreadable".`;
    }
  }
  return { save: emptySave(), notice: problem };
}

export const writeSave = (save: Save, storage: Storage = localStorage) =>
  storage.setItem(STORAGE_KEY, JSON.stringify(save));
