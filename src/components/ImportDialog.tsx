import type { ImportFile } from "../lib/collection";
import { Modal } from "./Modal";

type Props = { file: ImportFile; onApply: (how: "combine" | "replace") => void; onClose: () => void };

export function ImportDialog({ file, onApply, onClose }: Props) {
  if (file.kind === "roster") {
    return (
      <Modal label="Import dragon list" className="small" onClose={onClose}>
        <h2>Update dragon details?</h2>
        <p>This file lists {file.records.length} dragons. New dragons will be added, and elements, hints, and event tags updated. Your ownership, levels, and notes won't change.</p>
        <div className="row"><button className="button primary" onClick={() => onApply("combine")}>Update details</button></div>
      </Modal>
    );
  }
  const edited = Object.keys(file.save.edits).length;
  return (
    <Modal label="Import backup" className="small" onClose={onClose}>
      <h2>Import this backup?</h2>
      <p>It has changes to {edited} {edited === 1 ? "dragon" : "dragons"} and {file.save.custom.length} you added yourself.</p>
      <p><b>Combine</b> adds the backup to what's here. Where both changed the same thing, the backup wins.</p>
      <p><b>Replace</b> makes this collection match the backup exactly.</p>
      <div className="row">
        <button className="button primary" onClick={() => onApply("combine")}>Combine</button>
        <button className="button" onClick={() => onApply("replace")}>Replace</button>
      </div>
    </Modal>
  );
}
