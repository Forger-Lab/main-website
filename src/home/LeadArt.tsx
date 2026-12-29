import type { LeadCardSpec } from "./data";

/**
 * The pictures on the "Show up at the right moment" cards, one per channel.
 * Drawn finished; when a card comes to the top its picture builds itself once
 * (keyframes in lead-cards.css, `--d` is each part's delay in seconds).
 * Every number comes from the case studies (lib/cases.ts). Nothing else is counted.
 */
const at = (d: number) => ({ "--d": `${d}s` }) as React.CSSProperties;

const LENS = "M7 0a7 7 0 1 0 0 14A7 7 0 0 0 7 0ZM12 12l5 5";

/** Someone searches; your business climbs over the others, in Google and in the AI answer. */
function SearchArt() {
  const row = (y: number) => (
    <g transform={`translate(24 ${y})`}>
      <rect className="mod" width="284" height="46" rx="12" />
      <circle className="dim" cx="25" cy="23" r="10" />
      <rect className="dim" x="46" y="13" width="112" height="7" rx="3.5" />
      <rect className="faint" x="46" y="27" width="190" height="6" rx="3" />
    </g>
  );
  return (
    <svg viewBox="0 0 560 400" role="img" aria-label="A search where your business rises to the top result and is named in the AI answer. Leads grow from zero to 5 to 6 a month in four months.">
      <rect className="mod" x="24" y="24" width="512" height="46" rx="23" />
      <path className="line" d={LENS} transform="translate(42 39)" />
      <g className="la-type">
        <text className="t" x="72" y="52">security company near me</text>
      </g>

      <g className="la-sink">{row(144)}</g>
      <g className="la-sink">{row(200)}</g>
      <g className="la-climb">
        <rect className="hot" x="24" y="88" width="284" height="46" rx="12" />
        <path className="ink" d="M49 100c.9 5.7 3.3 8.1 9 9-5.7.9-8.1 3.3-9 9-.9-5.7-3.3-8.1-9-9 5.7-.9 8.1-3.3 9-9Z" />
        <text className="t b ink" x="70" y="116">Your business</text>
      </g>

      <g className="la-in" style={at(1.5)}>
        <rect className="mod" x="324" y="88" width="212" height="158" rx="16" />
        <path className="pink" d="M350 104c.8 5 2.9 7.1 8 8-5.1.9-7.2 3-8 8-.8-5-2.9-7.1-8-8 5.1-.9 7.2-3 8-8Z" />
        <text className="t s" x="366" y="116">AI answer</text>
        <rect className="faint" x="342" y="136" width="176" height="7" rx="3.5" />
        <rect className="faint" x="342" y="152" width="146" height="7" rx="3.5" />
        <rect className="ring" x="342" y="174" width="130" height="28" rx="14" />
        <text className="t s" x="357" y="192.5">Your business</text>
        <rect className="faint" x="342" y="218" width="112" height="7" rx="3.5" />
      </g>

      <path className="rule" d="M24 366H536" />
      <path className="area la-in" style={at(2.6)} d="M40 366C180 364 300 350 380 320S480 288 500 284V366Z" />
      <path className="curve la-draw" style={at(1.9)} pathLength="1" d="M40 366C180 364 300 350 380 320S480 288 500 284" />
      <circle className="hot" cx="40" cy="366" r="6" />
      <g className="la-pop" style={at(2.8)}>
        <circle className="knob" cx="500" cy="284" r="8" />
      </g>
      <text className="t s m" x="24" y="388">Month 0</text>
      <text className="t s m" x="536" y="388" textAnchor="end">Month 4</text>
      <text className="t s" x="24" y="346">0 leads</text>
      <text className="t s la-in" style={at(2.8)} x="484" y="276" textAnchor="end">5–6 a month</text>
    </svg>
  );
}

/** One ad on the left, every lead it brought on the right, and where each one went. */
function AdsArt() {
  const stops = ["Social ad", "Lead form", "CRM", "Email follow-up"];
  return (
    <svg viewBox="0 0 560 400" role="img" aria-label="A social ad turns into about 500 leads, one dot each, which flow through a lead form into the CRM and an email follow-up.">
      <defs>
        {/* 25 across, 20 down: one dot per lead */}
        <pattern id="lead-dots" x="216" y="62" width="12.8" height="11.8" patternUnits="userSpaceOnUse">
          <circle className="pink" cx="6.4" cy="5.9" r="3.7" />
        </pattern>
      </defs>
      <rect className="mod" x="24" y="24" width="164" height="274" rx="18" />
      <circle className="dim" cx="48" cy="50" r="10" />
      <rect className="dim" x="66" y="41" width="62" height="7" rx="3.5" />
      <text className="t xs m" x="66" y="61">Sponsored</text>
      <rect className="hot" x="38" y="76" width="136" height="118" rx="12" />
      <circle cx="146" cy="104" r="13" fill="#fff" opacity=".9" />
      <path d="M38 180l38-44 30 32 18-17 50 41a12 12 0 0 1-12 2H50a12 12 0 0 1-12-12Z" fill="#fff" opacity=".28" />
      <rect className="dim" x="38" y="208" width="112" height="7" rx="3.5" />
      <rect className="faint" x="38" y="223" width="136" height="6" rx="3" />
      <g className="la-press">
        <rect x="38" y="246" width="136" height="36" rx="18" fill="#fff" />
        <text className="t ink" x="106" y="269" textAnchor="middle">Enquire now</text>
      </g>

      <text className="t s" x="218" y="44">Every dot is a lead</text>
      <rect className="la-fill" x="216" y="62" width="320" height="236" fill="url(#lead-dots)" />

      <path className="rule" d="M60 340H484" />
      <path className="curve la-draw" style={at(1.5)} pathLength="1" d="M60 340H484" />
      {stops.map((s, i) => (
        <g key={s}>
          <g className="la-pop" style={at(1.5 + i * 0.3)}>
            <circle className="knob" cx={60 + (424 / 3) * i} cy="340" r="8" />
          </g>
          <text className="t s" x={60 + (424 / 3) * i} y="370" textAnchor="middle">{s}</text>
        </g>
      ))}
    </svg>
  );
}

const PROFILES = [
  { name: "Bukhari Foods", at: "UAE", src: "/clients/bukhari.png" },
  { name: "Allied College", at: "Pakistan", src: "/clients/allied.png" },
  { name: "ArchiTech", at: "Pakistan", src: "/clients/architech.png" },
  { name: "Disegno", at: "Pakistan", src: "/clients/disegno.png" },
];

/** The posts on a profile: three little pictures, each brand in its own order. */
const POSTS = [
  <path key="hill" fill="currentColor" opacity=".85" d="M0 44l20-22 14 14 10-9 14 15v8H0Z" />,
  <circle key="sun" fill="currentColor" opacity=".85" cx="29" cy="25" r="13" />,
  <path key="play" fill="currentColor" opacity=".9" d="M22 14l18 11-18 11Z" />,
];

/** Four brands' profiles, filling up post by post. */
function SocialArt() {
  return (
    <svg viewBox="0 0 560 400" role="img" aria-label="Social profiles for Bukhari Foods, Allied College, ArchiTech and Disegno filling up with posts.">
      {PROFILES.map((p, i) => (
        <g key={p.name} transform={`translate(${24 + (i % 2) * 264} ${24 + Math.floor(i / 2) * 184})`}>
          <rect className="mod" width="248" height="168" rx="18" />
          <circle cx="42" cy="42" r="22" fill="#fff" />
          <image href={p.src} x="27" y="27" width="30" height="30" />
          <text className="t b" x="76" y="38">{p.name}</text>
          <text className="t s m" x="76" y="56">{p.at}</text>
          {POSTS.map((_, k) => (
            <g key={k} transform={`translate(${18 + k * 73} 82)`}>
              <rect className="faint" width="66" height="68" rx="10" />
              <g className="la-pop" style={at(0.5 + k * 0.45 + i * 0.12)}>
                <rect className={["hot", "violet", "dim"][(k + i) % 3]} width="66" height="68" rx="10" />
                <g transform="translate(4 9)" color={(k + i) % 3 === 0 ? "#1A1328" : "#FFFFFF"}>{POSTS[(k + i) % 3]}</g>
              </g>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

export default function LeadArt({ variant }: { variant: LeadCardSpec["variant"] }) {
  return (
    <figure className="lc-art">
      {variant === "seo" ? <SearchArt /> : variant === "marketing" ? <AdsArt /> : <SocialArt />}
    </figure>
  );
}
