import { useState, type CSSProperties } from "react";
import { RotateCcw, Star, Trash2 } from "lucide-react";
import { elementColor, elementLabel } from "../data/elements";
import { canBeRift } from "../lib/browse";
import { toLevel } from "../lib/normalize";
import { TYPE_LABELS, type Dragon, type DragonFields } from "../types";
import { DragonArt } from "./DragonArt";
import { AvailabilityPicker, ElementPicker, TypeSelect } from "./Fields";
import { Modal } from "./Modal";
import { StatusToggles } from "./StatusToggles";

type Props = {
  dragon: Dragon;
  elements: string[];
  onChange: (id: string, patch: Partial<DragonFields>) => void;
  onReset: (id: string) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
};

export function DragonDetail({ dragon, elements, onChange, onReset, onRemove, onClose }: Props) {
  const set = (patch: Partial<DragonFields>) => onChange(dragon.id, patch);
  const [name, setName] = useState(dragon.name);

  return (
    <Modal label={`${dragon.name} dragon`} className="detail" onClose={onClose}>
      <div className="detail-art" style={{ "--tint": elementColor(dragon.elements[0] ?? "") } as CSSProperties}>
        <DragonArt dragon={dragon} large />
      </div>
      <div className="detail-info">
        <h2>{dragon.name}</h2>
        <p className="card-elements">
          <span>{TYPE_LABELS[dragon.dragonType]}</span>
          {dragon.elements.map((e) => <span key={e}><i style={{ background: elementColor(e) }} />{elementLabel(e)}</span>)}
        </p>

        <StatusToggles dragon={dragon} onChange={onChange} full />
        {!canBeRift(dragon) && <p className="hint-line">The source data says this dragon can't enter the Rift. You can still tick it.</p>}

        <div className="row">
          <label className="field level-field">
            <span>Level</span>
            <input type="number" inputMode="numeric" min={1} max={99} placeholder="Not set" value={dragon.level ?? ""} onChange={(e) => set({ level: toLevel(e.target.value) })} />
          </label>
          <button className="button favorite" aria-pressed={dragon.favorite} onClick={() => set({ favorite: !dragon.favorite })}>
            <Star size={17} /> {dragon.favorite ? "Favorite" : "Add to favorites"}
          </button>
        </div>

        <label className="field">
          <span>Breeding hint</span>
          <textarea rows={2} placeholder="No hint yet" value={dragon.breedingHint} onChange={(e) => set({ breedingHint: e.target.value })} />
        </label>
        <label className="field">
          <span>Your notes</span>
          <textarea rows={3} placeholder="Pairs to try, dates, reminders" value={dragon.notes} onChange={(e) => set({ notes: e.target.value })} />
        </label>
        <AvailabilityPicker value={dragon.availability} onChange={(availability) => set({ availability })} />

        <details className="edit-details">
          <summary>Edit name, elements, and artwork</summary>
          <label className="field">
            <span>Name</span>
            <input
              value={name}
              onChange={(e) => { setName(e.target.value); if (e.target.value.trim()) set({ name: e.target.value }); }}
              onBlur={() => { setName(dragon.name.trim()); set({ name: dragon.name.trim() }); }}
            />
          </label>
          <TypeSelect value={dragon.dragonType} onChange={(dragonType) => set({ dragonType })} />
          <ElementPicker value={dragon.elements} options={elements} onChange={(next) => set({ elements: next })} />
          <label className="field">
            <span>Thumbnail address or path</span>
            <input value={dragon.imageRef} placeholder="dragons/Plant_Dragon.webp" onChange={(e) => set({ imageRef: e.target.value.trim() })} />
          </label>
          <label className="field">
            <span>Larger image (optional)</span>
            <input value={dragon.imageLargeRef} placeholder="dragons/Plant_Dragon_large.webp" onChange={(e) => set({ imageLargeRef: e.target.value.trim() })} />
          </label>
          {dragon.custom ? (
            <button className="button danger" onClick={() => onRemove(dragon.id)}><Trash2 size={16} /> Delete this dragon</button>
          ) : (
            <button className="button" onClick={() => onReset(dragon.id)}><RotateCcw size={16} /> Reset details to original</button>
          )}
        </details>

        {dragon.source && (
          <p className="hint-line">
            Source data: {dragon.source.type}, {dragon.source.riftEligible ? "Rift-eligible" : "not Rift-eligible"}
          </p>
        )}
      </div>
    </Modal>
  );
}
