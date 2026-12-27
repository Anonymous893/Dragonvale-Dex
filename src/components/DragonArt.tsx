import { useId, useState } from "react";
import { elementColor } from "../data/elements";
import type { Dragon } from "../types";

const EGG = "M50 6C74 6 90 44 90 70C90 96 72 114 50 114C28 114 10 96 10 70C10 44 26 6 50 6Z";

function seededRandom(text: string) {
  let seed = 7;
  for (const char of text) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

/** Stand-in for missing artwork: an egg banded with the dragon's element colors. */
function Egg({ dragon }: { dragon: Dragon }) {
  const clip = useId();
  const random = seededRandom(dragon.id);
  const colors = (dragon.elements.length ? dragon.elements : ["unknown"]).map(elementColor);
  const band = 108 / colors.length;
  const spots = Array.from({ length: 6 }, () => ({ x: 14 + random() * 72, y: 18 + random() * 86, r: 3 + random() * 5 }));

  return (
    <svg className={`egg egg-${dragon.dragonType}`} viewBox="0 0 100 124" aria-hidden="true">
      <ellipse cx="50" cy="114" rx="33" ry="7" fill="#1f2f55" opacity=".16" />
      <clipPath id={clip}><path d={EGG} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        {colors.map((color, i) => {
          const y = i ? 6 + band * i : 0;
          return <path key={i} fill={color} d={`M0 ${y}q12.5 ${i ? -9 : 0} 25 0t25 0t25 0t25 0V124H0Z`} />;
        })}
        {spots.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity=".34" />)}
        <path d="M90 60C90 96 72 114 50 114C36 114 24 107 17 96C50 108 76 92 80 40Z" fill="#1f2f55" opacity=".13" />
        <ellipse cx="35" cy="38" rx="7" ry="14" fill="#fff" opacity=".5" transform="rotate(20 35 38)" />
      </g>
      <path d={EGG} fill="none" stroke="#1f2f55" strokeOpacity=".28" strokeWidth="1.5" />
    </svg>
  );
}

type Props = { dragon: Dragon; large?: boolean; eager?: boolean };

export function DragonArt({ dragon, large = false, eager = false }: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const candidates = large ? [dragon.imageLargeRef, dragon.imageRef] : [dragon.imageRef];
  const src = candidates.find((ref) => ref && !failed.includes(ref));
  if (!src) return <Egg dragon={dragon} />;
  return (
    <img
      key={src}
      src={src}
      alt={`${dragon.name} dragon`}
      loading={eager || large ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed((list) => [...list, src])}
    />
  );
}
