import { AVAILABILITY_CATEGORIES, DRAGON_TYPES, TYPE_LABELS, type AvailabilityCategory, type DragonType } from "../types";
import { elementColor, elementLabel } from "../data/elements";

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export function ElementPicker({ value, options, onChange }: { value: string[]; options: string[]; onChange: (v: string[]) => void }) {
  return (
    <fieldset className="chips">
      <legend>Elements</legend>
      {options.map((e) => (
        <label key={e} className="chip">
          <input type="checkbox" checked={value.includes(e)} onChange={() => onChange(toggle(value, e))} />
          <i style={{ background: elementColor(e) }} />{elementLabel(e)}
        </label>
      ))}
    </fieldset>
  );
}

export function AvailabilityPicker({ value, onChange }: { value: AvailabilityCategory[]; onChange: (v: AvailabilityCategory[]) => void }) {
  return (
    <fieldset className="chips">
      <legend>Availability</legend>
      {AVAILABILITY_CATEGORIES.map((c) => (
        <label key={c} className="chip">
          <input
            type="checkbox"
            checked={value.includes(c)}
            onChange={() => {
              const next = toggle(value, c);
              onChange(AVAILABILITY_CATEGORIES.filter((x) => next.includes(x)));
            }}
          />
          {c}
        </label>
      ))}
    </fieldset>
  );
}

export function TypeSelect({ value, onChange }: { value: DragonType; onChange: (v: DragonType) => void }) {
  return (
    <label className="field">
      <span>Dragon type</span>
      <select value={value} onChange={(e) => onChange(e.target.value as DragonType)}>
        {DRAGON_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
      </select>
    </label>
  );
}
