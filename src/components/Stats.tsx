import { useMemo } from "react";
import { elementColor, elementLabel } from "../data/elements";
import { tallyRegular, tallyRift, type Filters, type Tally } from "../lib/browse";
import { TYPE_LABELS, DRAGON_TYPES, type Dragon } from "../types";

const percent = ({ owned, total }: Tally) => (total ? Math.floor((owned / total) * 100) : 0);

function Meter({ label, tally, kind }: { label: string; tally: Tally; kind: "regular" | "rift" }) {
  return (
    <div className={`meter meter-${kind}`}>
      <div className="meter-text"><span>{label}</span><b>{tally.owned} <small>of {tally.total}</small></b></div>
      <div className="track" role="img" aria-label={`${percent(tally)}% complete`}><span style={{ width: `${percent(tally)}%` }} /></div>
    </div>
  );
}

export function Progress({ dragons, onShow }: { dragons: Dragon[]; onShow: (status: Filters["status"]) => void }) {
  const owned = dragons.filter((d) => d.regularOwned || d.riftOwned).length;
  const breeding = dragons.filter((d) => d.breeding).length;
  const favorites = dragons.filter((d) => d.favorite).length;
  return (
    <section className="progress" aria-label="Collection progress">
      <Meter label="Regular park" tally={tallyRegular(dragons)} kind="regular" />
      <Meter label="Rift" tally={tallyRift(dragons)} kind="rift" />
      <button className="count" onClick={() => onShow("either")}><b>{owned}</b> / {dragons.length} owned</button>
      <button className="count" onClick={() => onShow("breeding")}><b>{breeding}</b> breeding now</button>
      <button className="count" onClick={() => onShow("favorite")}><b>{favorites}</b> {favorites === 1 ? "favorite" : "favorites"}</button>
    </section>
  );
}

export function Breakdown({ dragons, elements }: { dragons: Dragon[]; elements: string[] }) {
  const rows = useMemo(() => {
    const row = (key: string, label: string, color: string | null, group: Dragon[]) => ({
      key, label, color, regular: tallyRegular(group), rift: tallyRift(group),
    });
    return [
      ...DRAGON_TYPES.map((t) => row(t, TYPE_LABELS[t], null, dragons.filter((d) => d.dragonType === t))),
      ...elements.map((e) => row(`e-${e}`, elementLabel(e), elementColor(e), dragons.filter((d) => d.elements.includes(e)))),
    ];
  }, [dragons, elements]);

  const cell = (tally: Tally, kind: string) =>
    tally.total ? (
      <td className={`meter-${kind}`}>
        <div className="track" aria-hidden="true"><span style={{ width: `${percent(tally)}%` }} /></div>
        <span>{tally.owned} / {tally.total}</span>
      </td>
    ) : <td className="none">None</td>;

  return (
    <div className="breakdown">
      <table>
        <thead><tr><th scope="col">Type or element</th><th scope="col">Regular owned</th><th scope="col">Rift owned</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <th scope="row">{r.color && <i style={{ background: r.color }} />}{r.label}</th>
              {cell(r.regular, "regular")}
              {cell(r.rift, "rift")}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
