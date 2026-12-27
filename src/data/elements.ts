import type { Dragon } from "../types";
import { roster } from "./roster";

const COLORS: Record<string, string> = {
  plant: "#6fbf4b", fire: "#ee6a3c", earth: "#b5804d", cold: "#8fd6ee", lightning: "#f6d045",
  water: "#3f8fdc", air: "#c3e6f2", metal: "#9aa6b5", light: "#fdf0b0", dark: "#54467a",
  rift: "#9a5fe0", apocalypse: "#8d9a3c", ornamental: "#e58fb5", moon: "#a9b4e8", sun: "#fbb034",
  hidden: "#6b7f8c", aura: "#f2a6d8", treasure: "#e3b23c", olympus: "#f3e3c2", seasonal: "#d9793a",
  galaxy: "#3d3f94", dream: "#c9a7f0", chrysalis: "#8fcf9f", rainbow: "#f37fa0", gemstone: "#2fb6a3",
  zodiac: "#5867c9", crystalline: "#a6ecea", melody: "#e07ac2", surface: "#7f9f7c", monolith: "#7a7f86",
  snowflake: "#d6f0fb", legendary: "#eb7f13", mythic: "#f34a96"
};

export const elementColor = (element: string) => COLORS[element] ?? "#c9cfd8";
export const elementLabel = (element: string) => element.charAt(0).toUpperCase() + element.slice(1);

const rosterElements = roster.flatMap((d) => d.elements);
/** Every element in use, including any added by hand. */
export const listElements = (dragons: Dragon[]) =>
  [...new Set([...rosterElements, ...dragons.flatMap((d) => d.elements)])].sort();
