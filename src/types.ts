/** Add a new event here and it appears in every filter and form. */
export const AVAILABILITY_CATEGORIES = [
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
] as const;

export type AvailabilityCategory = (typeof AVAILABILITY_CATEGORIES)[number];

export const DRAGON_TYPES = ["standard", "ghostly", "rift-exclusive", "mythic", "legendary"] as const;
export type DragonType = (typeof DRAGON_TYPES)[number];

export const TYPE_LABELS: Record<DragonType, string> = {
  standard: "Standard",
  ghostly: "Ghostly",
  "rift-exclusive": "Rift-exclusive",
  mythic: "Mythic",
  legendary: "Legendary"
};

/** Untouched metadata from the original dataset. Never derived from or written to. */
export type DragonSource = {
  originalId: string;
  type: string;
  /** Whether the dragon can exist in the Rift. This does not mean Rift-exclusive. */
  riftEligible: boolean;
};

/** Everything a person can change about a dragon. */
export type DragonFields = {
  name: string;
  elements: string[];
  breedingHint: string;
  availability: AvailabilityCategory[];
  dragonType: DragonType;
  imageRef: string;
  /** Optional bigger picture for the detail view. Falls back to imageRef. */
  imageLargeRef: string;
  regularOwned: boolean;
  riftOwned: boolean;
  breeding: boolean;
  favorite: boolean;
  notes: string;
  level: number | null;
};

export type Dragon = DragonFields & {
  id: string;
  source: DragonSource | null;
  custom: boolean;
};
