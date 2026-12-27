/** Decorative floating islands behind the header. */
export function Sky() {
  const island = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-70 0C-60 34-34 38-22 66C-14 84-6 96 2 104C8 88 20 80 26 58C34 36 62 30 70 0Z" fill="#8b6b57" />
      <path d="M-70 0C-60 34-34 38-22 66C-14 84-6 96 2 104C0 70-14 40-20 0Z" fill="#6f5347" />
      <path d="M-76 0C-72-16-40-22 0-22S72-16 76 0C66 14 50 6 38 13S12 8 0 14S-28 6-40 13S-68 13-76 0Z" fill="#7cc255" />
      <path d="M-76 0C-72-16-40-22 0-22S72-16 76 0C50-8-50-8-76 0Z" fill="#9bd66c" />
      <path d="M-34-14v-22M36-14v-16" stroke="#6f5347" strokeWidth="5" />
      <circle cx="-34" cy="-46" r="17" fill="#4f9e52" /><circle cx="-26" cy="-38" r="11" fill="#5fb05c" />
      <circle cx="36" cy="-37" r="12" fill="#5fb05c" />
    </g>
  );
  const cloud = (x: number, y: number, s: number) => (
    <path transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".75" d="M-60 14a16 16 0 0 1 8-30a26 26 0 0 1 48-8a20 20 0 0 1 34 12a14 14 0 0 1 14 26Z" />
  );
  return (
    <svg className="sky" viewBox="0 0 1400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {cloud(170, 70, 1.1)}{cloud(620, 50, 0.8)}{cloud(1010, 90, 1.2)}{cloud(1330, 210, 1)}{cloud(420, 240, 0.9)}
      {island(660, 118, 0.75)}{island(60, 190, 0.9)}{island(1330, 90, 0.8)}
    </svg>
  );
}
