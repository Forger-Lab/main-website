/**
 * The drawing on each client card ("Who we work for"). It shows the result
 * itself, and only what the case study states: every mark counts something.
 * `tall` fills a closed card, `wide` sits on the bright of the open one.
 */
type Shape = "tall" | "wide";

const BOX: Record<Shape, [number, number]> = { tall: [110, 250], wide: [360, 120] };

/** cols x rows of rounded marks, exactly filling the box */
function marks([w, h]: [number, number], cols: number, rows: number, mw: number, mh: number) {
  const sx = (w - mw) / (cols - 1);
  const sy = (h - mh) / (rows - 1);
  const r = Math.min(mw, mh) / 2;
  let d = "";
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const l = +(x * sx).toFixed(2);
      const t = +(y * sy).toFixed(2);
      d += `M${l + r} ${t}h${mw - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${mh - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - mw}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - mh}a${r} ${r} 0 0 1 ${r} ${-r}z`;
    }
  return d;
}

/** 5–6 leads a month: five solid, the sixth in outline */
function Vigilant({ shape }: { shape: Shape }) {
  const at = (i: number) => (shape === "tall" ? [27 + (i % 2) * 56, 41 + Math.floor(i / 2) * 84] : [28 + i * 60.8, 60]);
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => {
        const [x, y] = at(i);
        return i < 5 ? (
          <circle key={i} className="ink" cx={x} cy={y} r={26} />
        ) : (
          <circle key={i} className="line" cx={x} cy={y} r={24.5} strokeWidth={3} strokeDasharray="7 5.8" />
        );
      })}
    </>
  );
}

/** ~2,000 class hours, 20 to a mark, all of them reviewed */
const Noon = ({ shape }: { shape: Shape }) => (
  <path className="ink" d={shape === "tall" ? marks(BOX.tall, 5, 20, 18, 8) : marks(BOX.wide, 20, 5, 12, 18)} />
);

/** ~500 leads, one dot each */
const Allied = ({ shape }: { shape: Shape }) => (
  <path className="ink" d={shape === "tall" ? marks(BOX.tall, 20, 25, 3.8, 3.8) : marks(BOX.wide, 50, 10, 4.8, 4.8)} />
);

/** launch, ~500 leads by month 3, $9K+ by month 6 */
function Architech({ shape }: { shape: Shape }) {
  const tall = shape === "tall";
  const d = tall ? "M8 228C50 224 64 182 78 138S92 60 98 30" : "M8 104C90 102 130 84 176 62S300 18 344 14";
  const [mid, end] = tall ? [[78, 138], [98, 30]] : [[176, 62], [344, 14]];
  return (
    <>
      <path className="line" d={d} strokeWidth={4} strokeLinecap="round" />
      <circle className="ink" cx={8} cy={tall ? 228 : 104} r={6} />
      <circle className="dot" cx={mid[0]} cy={mid[1]} r={8} strokeWidth={4} />
      <circle className="dot" cx={end[0]} cy={end[1]} r={10} strokeWidth={4} />
      {tall ? (
        <>
          <text x={0} y={104}>~500 leads</text>
          <text x={0} y={119} className="soft">Month 3</text>
          <text x={0} y={14}>$9K+</text>
          <text x={0} y={29} className="soft">Month 6</text>
          <text x={24} y={248} className="soft">Launch</text>
        </>
      ) : (
        <>
          <text x={2} y={86}>Launch</text>
          <text x={186} y={88}>Month 3, ~500 leads</text>
          <text x={354} y={48} textAnchor="end">Month 6, $9K+</text>
        </>
      )}
    </>
  );
}

/** sales adding up over the first three months */
function Disegno({ shape }: { shape: Shape }) {
  const tall = shape === "tall";
  return (
    <>
      <path className="ink" d={tall ? "M0 226C44 220 70 150 110 20V226Z" : "M0 98C140 94 250 60 360 4V98Z"} />
      {[1, 2].map((m) => (
        <path key={m} className="gap" d={tall ? `M${m * 36.7} 0V228` : `M${m * 120} 0V100`} strokeWidth={3} />
      ))}
      {tall ? (
        <>
          <text x={0} y={246} className="soft">Day 1</text>
          <text x={110} y={246} textAnchor="end" className="soft">Day 90</text>
        </>
      ) : (
        <>
          <text x={0} y={117}>Day 1</text>
          <text x={360} y={117} textAnchor="end">Day 90</text>
        </>
      )}
    </>
  );
}

/** where the launch stands */
const LAUNCH = [
  { label: "Storefront", state: "done" },
  { label: "Social", state: "done" },
  { label: "Warm-up", state: "now" },
  { label: "Paid launch", state: "next" },
] as const;
function Bukhari({ shape }: { shape: Shape }) {
  const tall = shape === "tall";
  const at = (i: number) => (tall ? [13, 32 + i * 62] : [16 + i * 104, 44]);
  return (
    <>
      <path className="line soft-line" d={tall ? "M13 32V218" : "M16 44H328"} strokeWidth={2.5} />
      <path className="line" d={tall ? "M13 32V156" : "M16 44H224"} strokeWidth={2.5} />
      {LAUNCH.map(({ label, state }, i) => {
        const [x, y] = at(i);
        return (
          <g key={label}>
            <circle className={state === "done" ? "ink" : "dot"} data-state={state} cx={x} cy={y} r={state === "done" ? 13 : 11.5} strokeWidth={3} />
            {state === "done" && <path className="tick" d={`M${x - 5} ${y}l3.6 3.8 6.6-7.4`} strokeWidth={2.6} />}
            <text x={tall ? 34 : i === 3 ? 358 : x - 13} textAnchor={!tall && i === 3 ? "end" : undefined} y={tall ? y + 4 : y + 34} className={state === "next" ? "soft" : undefined}>{label}</text>
          </g>
        );
      })}
    </>
  );
}

const ART: Record<string, (props: { shape: Shape }) => React.ReactNode> = {
  "vigilant-security": Vigilant,
  "noon-academy": Noon,
  "architech-institute": Architech,
  "allied-college": Allied,
  disegno: Disegno,
  "bukhari-foods": Bukhari,
};

export default function ClientArt({ slug, shape }: { slug: string; shape: Shape }) {
  const Art = ART[slug];
  if (!Art) return null;
  return (
    <svg className={`cl-art is-${shape}`} viewBox={`0 0 ${BOX[shape].join(" ")}`} preserveAspectRatio="xMinYMid meet" aria-hidden="true" focusable="false">
      <Art shape={shape} />
    </svg>
  );
}
