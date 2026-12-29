import Sweep from "./Sweep";
import { useState } from "react";
import { CASES, MARKETS, type Market } from "@/lib/cases";
import CaseCard from "./CaseCard";
import Flags from "./Flags";

export default function WorkGrid() {
  const [m, setM] = useState<Market | "All">("All");
  const list = CASES.filter((c) => m === "All" || c.market === m);
  return (
    <div className="workgrid">
      <div className="filters" role="group" aria-label="Filter by market">
        {(["All", ...MARKETS] as const).map((x) => (
          <button key={x} className={m === x ? "sweep on" : "sweep"} data-lean="0.3" aria-pressed={m === x} onClick={() => setM(x)}>
            <Sweep>{x === "All" ? <span>All markets</span> : <><Flags market={x} size={16} /><span>{x}</span></>}</Sweep>
          </button>
        ))}
      </div>
      <div className="ccards all">
        {list.map((c) => <CaseCard key={c.slug} c={c} />)}
      </div>
    </div>
  );
}
