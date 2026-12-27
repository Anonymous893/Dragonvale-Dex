import { Castle, Heart, Orbit } from "lucide-react";
import type { Dragon, DragonFields } from "../types";

const STATUSES = [
  { key: "regularOwned", label: "Regular", describe: "Regular version owned", Icon: Castle },
  { key: "riftOwned", label: "Rift", describe: "Rift version owned", Icon: Orbit },
  { key: "breeding", label: "Breeding", describe: "Currently breeding", Icon: Heart },
] as const;

type Props = { dragon: Dragon; onChange: (id: string, patch: Partial<DragonFields>) => void; full?: boolean };

export function StatusToggles({ dragon, onChange, full = false }: Props) {
  return (
    <div className={full ? "statuses statuses-full" : "statuses"}>
      {STATUSES.map(({ key, label, describe, Icon }) => (
        <label key={key} className={`status status-${key}`}>
          <input
            type="checkbox"
            checked={dragon[key]}
            onChange={(e) => onChange(dragon.id, { [key]: e.target.checked })}
            aria-label={`${dragon.name}: ${describe}`}
          />
          <Icon size={full ? 20 : 17} aria-hidden="true" />
          <span>{full ? describe : label}</span>
        </label>
      ))}
    </div>
  );
}
