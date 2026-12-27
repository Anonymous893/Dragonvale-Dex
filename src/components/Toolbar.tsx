import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { elementLabel } from "../data/elements";
import { NO_FILTERS, NOT_SET, SORTS, STATUS_FILTERS, type Filters } from "../lib/browse";
import { AVAILABILITY_CATEGORIES, DRAGON_TYPES, TYPE_LABELS } from "../types";

type Props = { filters: Filters; elements: string[]; onChange: (filters: Filters) => void };

export function Toolbar({ filters, elements, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const active = (["element", "status", "availability", "type"] as const).filter((k) => filters[k]).length;

  const select = (key: keyof Filters, label: string, all: string | null, options: [string, string][]) => (
    <select
      aria-label={label}
      className={all && filters[key] ? "is-set" : ""}
      value={filters[key]}
      onChange={(e) => onChange({ ...filters, [key]: e.target.value })}
    >
      {all && <option value="">{all}</option>}
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );

  return (
    <search className="toolbar">
      <div className="toolbar-main">
        <label className="search-box">
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder="Search dragons" aria-label="Search dragons by name" value={filters.query} onChange={(e) => onChange({ ...filters, query: e.target.value })} />
        </label>
        <button className="button filters-button" aria-expanded={open} onClick={() => setOpen(!open)}>
          <SlidersHorizontal size={17} /> Filters{active > 0 && ` (${active})`}
        </button>
      </div>
      <div className={open ? "filters open" : "filters"}>
        {select("element", "Element", "All elements", elements.map((e) => [e, elementLabel(e)]))}
        {select("status", "Collection status", "Any status", Object.entries(STATUS_FILTERS).map(([k, v]) => [k, v.label]))}
        {select("availability", "Availability", "Any availability", [...AVAILABILITY_CATEGORIES.map((c): [string, string] => [c, c]), [NOT_SET, "Not set yet"]])}
        {select("type", "Dragon type", "All types", DRAGON_TYPES.map((t) => [t, TYPE_LABELS[t]]))}
        {select("sort", "Sort by", null, Object.entries(SORTS))}
        {(active > 0 || filters.query) && (
          <button className="button plain" onClick={() => onChange({ ...NO_FILTERS, sort: filters.sort })}><X size={16} /> Clear</button>
        )}
      </div>
    </search>
  );
}
