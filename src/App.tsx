import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChartNoAxesColumn, Download, Plus, Upload } from "lucide-react";
import { AddDragon } from "./components/AddDragon";
import { DragonDetail } from "./components/DragonDetail";
import { DragonGrid } from "./components/DragonGrid";
import { ImportDialog } from "./components/ImportDialog";
import { Sky } from "./components/Sky";
import { Breakdown, Progress } from "./components/Stats";
import { Toolbar } from "./components/Toolbar";
import { listElements } from "./data/elements";
import { filterDragons, NO_FILTERS, type Filters } from "./lib/browse";
import {
  STORAGE_KEY, addDragon, applyRoster, buildDragons, exportSave, loadSave, mergeSaves,
  parseImport, removeCustom, resetDetails, updateDragon, writeSave, type ImportFile, type Save,
} from "./lib/collection";
import type { DragonFields } from "./types";

type Notice = { text: string; undo?: Save };

const loaded = loadSave();

export default function App() {
  const [save, setSave] = useState(loaded.save);
  const [notice, setNotice] = useState<Notice | null>(loaded.notice ? { text: loaded.notice } : null);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [importing, setImporting] = useState<ImportFile | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      writeSave(save);
    } catch {
      setNotice({ text: "This browser couldn't save your last change. Export a backup so you don't lose it." });
    }
  }, [save]);

  // Follow changes made in another tab, so an old tab can't overwrite them.
  useEffect(() => {
    const follow = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) setSave(loadSave().save);
    };
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, []);

  const dragons = useMemo(() => buildDragons(save), [save]);
  const elements = useMemo(() => listElements(dragons), [dragons]);
  const shown = useMemo(() => filterDragons(dragons, filters), [dragons, filters]);
  const names = useMemo(() => new Set(dragons.map((d) => d.name.toLowerCase())), [dragons]);
  const open = dragons.find((d) => d.id === openId);

  const change = useCallback((id: string, patch: Partial<DragonFields>) => setSave((s) => updateDragon(s, id, patch)), []);

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportSave(save)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `dragonvale-dex-${new Date().toLocaleDateString("en-CA")}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const readFile = async (file?: File) => {
    if (fileInput.current) fileInput.current.value = "";
    if (!file) return;
    try {
      setImporting(parseImport(await file.text()));
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : "That file couldn't be read, so nothing was changed." });
    }
  };

  const applyImport = (how: "combine" | "replace") => {
    if (!importing) return;
    setSave(importing.kind === "roster" ? applyRoster(save, importing.records) : how === "replace" ? importing.save : mergeSaves(save, importing.save));
    setNotice({ text: importing.kind === "roster" ? "Dragon details updated." : "Backup imported.", undo: save });
    setImporting(null);
  };

  return (
    <>
      <header className="banner">
        <Sky />
        <div className="wrap">
          <div className="banner-top">
            <h1>DragonVale Dex</h1>
            <div className="actions">
              <button className="button" onClick={() => fileInput.current?.click()}><Upload size={17} /> Import</button>
              <button className="button" onClick={download}><Download size={17} /> Export</button>
              <button className="button primary" onClick={() => setAdding(true)}><Plus size={17} /> Add dragon</button>
              <input ref={fileInput} type="file" accept="application/json,.json" hidden aria-label="Backup file" onChange={(e) => readFile(e.target.files?.[0])} />
            </div>
          </div>
          <Progress dragons={dragons} onShow={(status) => setFilters({ ...NO_FILTERS, status })} />
        </div>
      </header>

      <Toolbar filters={filters} elements={elements} onChange={setFilters} />

      <main className="wrap">
        <div className="results">
          <p role="status">{shown.length === dragons.length ? `${dragons.length} dragons` : `${shown.length} of ${dragons.length} dragons`}</p>
          <button className="button plain" aria-expanded={showStats} onClick={() => setShowStats(!showStats)}>
            <ChartNoAxesColumn size={17} /> {showStats ? "Hide statistics" : "Statistics by element"}
          </button>
        </div>
        {showStats && <Breakdown dragons={dragons} elements={elements} />}
        {shown.length ? (
          <DragonGrid key={JSON.stringify(filters)} dragons={shown} onOpen={setOpenId} onChange={change} />
        ) : (
          <div className="empty">
            <h2>No dragons match</h2>
            <p>Try a different name or fewer filters.</p>
            <button className="button" onClick={() => setFilters(NO_FILTERS)}>Show all dragons</button>
          </div>
        )}
      </main>

      <footer className="wrap">A personal fan project, not affiliated with DECA Games. Saved in this browser only, so export a backup now and then.</footer>

      {open && (
        <DragonDetail
          key={open.id}
          dragon={open}
          elements={elements}
          onChange={change}
          onReset={(id) => { setSave(resetDetails(save, id)); setOpenId(null); setNotice({ text: `${open.name} was reset to its original details.`, undo: save }); }}
          onRemove={(id) => { setSave(removeCustom(save, id)); setOpenId(null); setNotice({ text: `${open.name} was deleted.`, undo: save }); }}
          onClose={() => setOpenId(null)}
        />
      )}
      {adding && (
        <AddDragon
          elements={elements}
          names={names}
          onClose={() => setAdding(false)}
          onAdd={(fields) => { const added = addDragon(save, fields); setSave(added.save); setAdding(false); setOpenId(added.id); }}
        />
      )}
      {importing && <ImportDialog file={importing} onApply={applyImport} onClose={() => setImporting(null)} />}

      <div className="notice-area" role="status">
        {notice && (
          <div className="notice">
            <span>{notice.text}</span>
            {notice.undo && <button onClick={() => { setSave(notice.undo!); setNotice(null); }}>Undo</button>}
            <button onClick={() => setNotice(null)}>Dismiss</button>
          </div>
        )}
      </div>
    </>
  );
}
