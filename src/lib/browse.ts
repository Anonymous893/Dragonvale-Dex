import type { Dragon } from "../types";

export const STATUS_FILTERS = {
  regular: { label: "Regular owned", test: (d: Dragon) => d.regularOwned },
  rift: { label: "Rift owned", test: (d: Dragon) => d.riftOwned },
  either: { label: "Have either version", test: (d: Dragon) => d.regularOwned || d.riftOwned },
  both: { label: "Have both versions", test: (d: Dragon) => d.regularOwned && d.riftOwned },
  missingRegular: { label: "Missing regular", test: (d: Dragon) => canBeRegular(d) && !d.regularOwned },
  missingRift: { label: "Missing Rift", test: (d: Dragon) => canBeRift(d) && !d.riftOwned },
  breeding: { label: "Currently breeding", test: (d: Dragon) => d.breeding },
  favorite: { label: "Favorites", test: (d: Dragon) => d.favorite },
} as const;

export const SORTS = {
  name: "Name A to Z",
  nameDesc: "Name Z to A",
  level: "Highest level",
} as const;

export type Filters = {
  query: string;
  element: string;
  status: "" | keyof typeof STATUS_FILTERS;
  availability: string;
  type: string;
  sort: keyof typeof SORTS;
};

export const NO_FILTERS: Filters = { query: "", element: "", status: "", availability: "", type: "", sort: "name" };

export const NOT_SET = "not-set";

/** Rift-exclusive dragons have no regular version to collect. */
export const canBeRegular = (d: Dragon) => d.dragonType !== "rift-exclusive";

/** Legendary and Ghostly dragons cannot have a Rift version; others default eligible when source is missing. */
export const canBeRift = (d: Dragon) => {
  if (d.dragonType === "legendary" || d.dragonType === "ghostly" || d.dragonType === "mythic") return false;
  return d.dragonType === "rift-exclusive" || (d.source ? d.source.riftEligible : true);
};

export function filterDragons(dragons: Dragon[], f: Filters): Dragon[] {
  const query = f.query.trim().toLowerCase();
  const found = dragons.filter(
    (d) =>
      (!query || d.name.toLowerCase().includes(query)) &&
      (!f.element || d.elements.includes(f.element)) &&
      (!f.status || STATUS_FILTERS[f.status].test(d)) &&
      (!f.type || d.dragonType === f.type) &&
      (!f.availability ||
        (f.availability === NOT_SET ? !d.availability.length : (d.availability as string[]).includes(f.availability))),
  );
  if (f.sort === "nameDesc") found.reverse();
  if (f.sort === "level") found.sort((a, b) => (b.level ?? 0) - (a.level ?? 0));
  return found;
}

export type Tally = { owned: number; total: number };

/** An owned dragon always counts toward the total, so progress can't pass 100%. */
export const tallyRegular = (dragons: Dragon[]): Tally => ({
  owned: dragons.filter((d) => d.regularOwned).length,
  total: dragons.filter((d) => canBeRegular(d) || d.regularOwned).length,
});

export const tallyRift = (dragons: Dragon[]): Tally => ({
  owned: dragons.filter((d) => d.riftOwned).length,
  total: dragons.filter((d) => canBeRift(d) || d.riftOwned).length,
});

export const tallyCombined = (dragons: Dragon[]): Tally => {
  const regular = tallyRegular(dragons);
  const rift = tallyRift(dragons);
  return {
    owned: regular.owned + rift.owned,
    total: regular.total + rift.total,
  };
};