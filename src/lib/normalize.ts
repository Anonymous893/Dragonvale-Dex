import {
  AVAILABILITY_CATEGORIES,
  DRAGON_TYPES,
  type AvailabilityCategory,
  type DragonFields,
  type DragonSource,
  type DragonType,
} from "../types";

export type Json = Record<string, unknown>;

export const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Names used by the dataset or older app versions for one of today's categories. */
const AVAILABILITY_ALIASES: Record<string, AvailabilityCategory> = {
  Winter: "Christmas",
  Regular: "Permanent",
};

export function toAvailability(value: unknown): AvailabilityCategory[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  const known = new Set<AvailabilityCategory>();
  for (const item of list) {
    const label = String(item);
    const category = Object.hasOwn(AVAILABILITY_ALIASES, label) ? AVAILABILITY_ALIASES[label] : label;
    const match = AVAILABILITY_CATEGORIES.find((c) => c === category);
    known.add(match ?? "Other");
  }
  return AVAILABILITY_CATEGORIES.filter((c) => known.has(c));
}

export function toElements(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((e) => String(e).trim().toLowerCase()).filter(Boolean))];
}

export function toLevel(value: unknown): number | null {
  const level = Math.floor(Number(value));
  return value === null || value === "" || !Number.isFinite(level) || level < 1 ? null : Math.min(level, 99);
}

export function toSource(value: unknown): DragonSource | null {
  if (!isObject(value)) return null;
  return {
    originalId: String(value.originalId ?? ""),
    type: String(value.type ?? "unknown"),
    riftEligible: value.riftEligible !== false,
  };
}

/** Keeps only recognised fields with usable values, so a damaged file can't break the app. */
export function toFields(raw: Json): Partial<DragonFields> {
  const out: Partial<DragonFields> = {};
  if (typeof raw.name === "string" && raw.name.trim()) out.name = raw.name;
  if (Array.isArray(raw.elements)) out.elements = toElements(raw.elements);
  if (typeof raw.breedingHint === "string") out.breedingHint = raw.breedingHint;
  if (raw.availability !== undefined) out.availability = toAvailability(raw.availability);
  if (DRAGON_TYPES.includes(raw.dragonType as DragonType)) out.dragonType = raw.dragonType as DragonType;
  const image = raw.imageRef ?? raw.imageUrl;
  if (typeof image === "string") out.imageRef = image;
  if (typeof raw.imageLargeRef === "string") out.imageLargeRef = raw.imageLargeRef;
  for (const key of ["regularOwned", "riftOwned", "breeding", "favorite"] as const) {
    if (typeof raw[key] === "boolean") out[key] = raw[key];
  }
  if (typeof raw.notes === "string") out.notes = raw.notes;
  if (raw.level !== undefined) out.level = toLevel(raw.level);
  return out;
}
