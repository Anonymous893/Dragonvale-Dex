import type { Dragon, DragonSource, DragonType } from "../types";
import { toAvailability } from "../lib/normalize";
import rawDragons from "./dragons.json";
import rawImages from "./images.json";

type RawDragon = {
  id: string;
  name: string;
  elements: string[];
  breedingHint: string;
  availability: string[];
  imageRef: string | null;
  regularOwned: boolean;
  riftOwned: boolean;
  breeding: boolean;
  dragonType: string;
  source: DragonSource;
};

/** Artwork references by dragon id, kept apart from dragons.json so the roster stays as imported. */
const images = rawImages as Record<string, { thumb?: string; large?: string }>;

export const roster: Dragon[] = (rawDragons as RawDragon[]).map((raw) => ({
  id: raw.id,
  name: raw.name,
  elements: raw.elements,
  breedingHint: raw.breedingHint,
  availability: toAvailability(raw.availability),
  dragonType: raw.dragonType as DragonType,
  imageRef: raw.imageRef ?? images[raw.id]?.thumb ?? "",
  imageLargeRef: images[raw.id]?.large ?? "",
  regularOwned: raw.regularOwned,
  riftOwned: raw.riftOwned,
  breeding: raw.breeding,
  favorite: false,
  notes: "",
  level: null,
  source: raw.source,
  custom: false,
}));
