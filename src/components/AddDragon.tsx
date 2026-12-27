import { useState } from "react";
import type { AvailabilityCategory, DragonFields, DragonType } from "../types";
import { AvailabilityPicker, ElementPicker, TypeSelect } from "./Fields";
import { Modal } from "./Modal";

type Props = { elements: string[]; names: Set<string>; onAdd: (fields: Partial<DragonFields>) => void; onClose: () => void };

export function AddDragon({ elements, names, onAdd, onClose }: Props) {
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [breedingHint, setHint] = useState("");
  const [availability, setAvailability] = useState<AvailabilityCategory[]>([]);
  const [dragonType, setType] = useState<DragonType>("standard");
  const duplicate = names.has(name.trim().toLowerCase());

  return (
    <Modal label="Add a dragon" className="small" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || duplicate) return;
          const rift = dragonType === "rift-exclusive";
          onAdd({ name: name.trim(), elements: picked, breedingHint, availability, dragonType, regularOwned: !rift, riftOwned: rift });
        }}
      >
        <h2>Add a dragon</h2>
        <label className="field">
          <span>Name</span>
          <input required autoFocus value={name} onChange={(e) => setName(e.target.value)} aria-describedby="name-problem" />
        </label>
        <p id="name-problem" className="problem" role="status">{duplicate && "That dragon is already in your dex."}</p>
        <TypeSelect value={dragonType} onChange={setType} />
        <ElementPicker value={picked} options={elements} onChange={setPicked} />
        <AvailabilityPicker value={availability} onChange={setAvailability} />
        <label className="field">
          <span>Breeding hint</span>
          <textarea rows={2} value={breedingHint} onChange={(e) => setHint(e.target.value)} />
        </label>
        <p className="hint-line">It starts as owned, like the rest of your roster. You can untick that on its page.</p>
        <button className="button primary" disabled={!name.trim() || duplicate}>Add dragon</button>
      </form>
    </Modal>
  );
}
