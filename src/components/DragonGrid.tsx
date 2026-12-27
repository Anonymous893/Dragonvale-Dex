import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { Star } from "lucide-react";
import { elementColor, elementLabel } from "../data/elements";
import { TYPE_LABELS, type Dragon, type DragonFields } from "../types";
import { DragonArt } from "./DragonArt";
import { StatusToggles } from "./StatusToggles";

const PAGE_SIZE = 48;
const EAGER_IMAGES = 12;

type Actions = {
  onOpen: (id: string) => void;
  onChange: (id: string, patch: Partial<DragonFields>) => void;
};

const DragonCard = memo(function DragonCard({ dragon, eager, onOpen, onChange }: Actions & { dragon: Dragon; eager: boolean }) {
  return (
    <li className="card" style={{ "--tint": elementColor(dragon.elements[0] ?? "") } as CSSProperties}>
      <button className="card-open" onClick={() => onOpen(dragon.id)}>
        <span className="card-art"><DragonArt dragon={dragon} eager={eager} /></span>
        <span className="card-name">{dragon.name}</span>
        <span className="card-elements">
          {dragon.elements.map((e) => (
            <span key={e}><i style={{ background: elementColor(e) }} />{elementLabel(e)}</span>
          ))}
        </span>
      </button>
      {dragon.dragonType !== "standard" && <span className={`type-tag type-${dragon.dragonType}`}>{TYPE_LABELS[dragon.dragonType]}</span>}
      {dragon.level !== null && <span className="level-tag">Lv {dragon.level}</span>}
      <button
        className="star"
        aria-pressed={dragon.favorite}
        aria-label={`Favorite ${dragon.name}`}
        onClick={() => onChange(dragon.id, { favorite: !dragon.favorite })}
      >
        <Star size={18} />
      </button>
      <StatusToggles dragon={dragon} onChange={onChange} />
    </li>
  );
});

/** Renders a page of cards at a time, so neither the DOM nor the network sees all ~1,000 at once. */
export function DragonGrid({ dragons, onOpen, onChange }: Actions & { dragons: Dragon[] }) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const sentinel = useRef<HTMLDivElement>(null);
  const hasMore = limit < dragons.length;

  useEffect(() => {
    if (!hasMore || !sentinel.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setLimit((n) => n + PAGE_SIZE),
      { rootMargin: "700px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
    // Re-observing after each page loads the next one if the sentinel is still near.
  }, [hasMore, limit]);

  return (
    <>
      <ul className="grid">
        {dragons.slice(0, limit).map((dragon, i) => (
          <DragonCard key={dragon.id} dragon={dragon} eager={i < EAGER_IMAGES} onOpen={onOpen} onChange={onChange} />
        ))}
      </ul>
      {hasMore && <div ref={sentinel} className="grid-more">Loading more dragons</div>}
    </>
  );
}
