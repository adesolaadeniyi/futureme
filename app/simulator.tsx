"use client";

import {useState, type ChangeEvent} from "react";
import {defaults, kinds, models, simulate, validate, type Kind, type Point} from "../lib/model";

const money = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD", maximumFractionDigits: 0});
const compact = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1});
const asDraft = (kind: Kind) => Object.fromEntries(Object.entries(defaults(kind)).map(([key, value]) => [key, String(value)]));
const initialDrafts = () => ({career: asDraft("career"), move: asDraft("move"), housing: asDraft("housing")});
const descriptions: Record<Kind, string> = {
  career: "Compares cumulative take-home earnings and subtracts training costs from the change path. Both salaries use the same effective deduction rate and grow on job anniversaries. Living expenses, benefits and bonuses are excluded.",
  move: "Compares cumulative cash savings after expenses and moving costs. Take-home pay stays fixed and both expense budgets increase annually at the entered rate. Include rent, transport and other recurring expenses in your budgets.",
  housing: "Both paths start with the same available cash. The renter invests the down payment and buyer closing costs. Each month the option with lower costs invests the difference. Buying includes estimated sale proceeds after selling fees and mortgage payoff. Ownership expenses stay fixed. Taxes on investments, mortgage deductions and liquidity constraints are excluded.",
};

function Projection({points, kind}: {points: Point[]; kind: Kind}) {
  const [selected, setSelected] = useState<number | null>(null);
  const end = points.length - 1;
  const index = Math.min(selected ?? end, end);
  const min = Math.min(0, ...points.flatMap(p => [p.baseline, p.alternative]));
  const max = Math.max(min + 1, ...points.flatMap(p => [p.baseline, p.alternative]));
  const scale = (value: number) => 176 - (value - min) / (max - min) * 156;
  const xpos = (month: number) => 74 + month / end * 481;
  const path = (key: "baseline" | "alternative") => points.map((p, i) =>
    (i ? "L" : "M") + xpos(i).toFixed(2) + "," + scale(p[key]).toFixed(2)).join(" ");
  const point = points[index];
  return <>
    <div className="legend">
      <span><i className="line base"/> {models[kind].baseline}</span>
      <span><i className="line"/> {models[kind].alternative}</span>
    </div>
    <svg className="chart" viewBox="0 0 574 214" role="img" aria-label="Projected financial paths over time. Use the chart month slider to read exact values.">
      {[0, .25, .5, .75, 1].map(fraction => {
        const v = min + (max - min) * fraction;
        return <g key={fraction}><line x1="74" x2="555" y1={scale(v)} y2={scale(v)} className="gridline"/>
          <text x="65" y={scale(v) + 4} textAnchor="end">{compact.format(v)}</text></g>;
      })}
      <path d={path("baseline")} className="plot base"/>
      <path d={path("alternative")} className="plot"/>
      <line x1={xpos(index)} x2={xpos(index)} y1="20" y2="176" className="marker"/>
      <circle cx={xpos(index)} cy={scale(point.baseline)} r="4" fill="#727c97"/>
      <circle cx={xpos(index)} cy={scale(point.alternative)} r="5" fill="#08765d"/>
      <text x="74" y="205">Start</text><text x="555" y="205" textAnchor="end">{end / 12} yr</text>
    </svg>
    <div className="inspect">
      <label htmlFor="inspect">Chart month <strong>{index}</strong></label>
      <input id="inspect" type="range" min="0" max={end} value={index} onChange={e => setSelected(Number(e.target.value))}/>
      <div className="readout"><span>{models[kind].baseline} <strong>{money.format(point.baseline)}</strong></span><span>{models[kind].alternative} <strong>{money.format(point.alternative)}</strong></span></div>
    </div>
  </>;
}

export default function Simulator() {
  const [kind, setKind] = useState<Kind>("career");
  const [years, setYears] = useState(5);
  const [drafts, setDrafts] = useState(initialDrafts);
  const spec = models[kind];
  const data = Object.fromEntries(Object.entries(drafts[kind]).map(([key, value]) =>
    [key, value.trim() === "" ? NaN : Number(value)]));
  const error = validate(kind, data, years);
  const result = error ? null : simulate(kind, data, years);
  const last = result?.points.at(-1);
  const rounded = Math.round(result?.difference ?? 0);
  const winning = rounded >= 0 ? spec.alternative : spec.baseline;
  function change(key: string, event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setDrafts(previous => ({...previous, [kind]: {...previous[kind], [key]: value}}));
  }
  return <>
    <header className="top"><div className="wrap top-inner">
      <div className="brand"><span className="logo" aria-hidden="true">✦</span> FutureMe</div>
      <span className="version">Private prototype <span>v0.1</span></span>
    </div></header>
    <main className="wrap">
      <section className="hero">
        <p className="eyebrow">DECISION SIMULATORS</p>
        <h1>What if you took<br className="desktop"/> a different path?</h1>
        <p>See how a career change, a move, or buying a home could affect your finances over time.</p>
      </section>
      <nav className="tabs" aria-label="Choose a simulator">
        {kinds.map(key => <button type="button" key={key} aria-pressed={key === kind}
          onClick={() => setKind(key)}><span aria-hidden="true">{models[key].mark}</span>{models[key].label}</button>)}
      </nav>
      <div className="workspace">
        <section className="panel inputs" aria-labelledby="inputs-title">
          <div className="panel-head"><h2 id="inputs-title">{spec.label}</h2><button className="reset" type="button"
            onClick={() => {setDrafts(p => ({...p, [kind]: asDraft(kind)})); setYears(5);}}>Reset</button></div>
          <p className="muted">{spec.intro}</p>
          <div className="fields">
            {spec.fields.map(f => <label key={f.key}>
              {f.label}
              <span className="input-wrap">
                {f.unit === "usd" && <span aria-hidden="true">$</span>}
                <input type="number" inputMode={f.unit === "years" || f.unit === "months" ? "numeric" : "decimal"}
                  step={f.unit === "years" || f.unit === "months" ? 1 : "any"} value={drafts[kind][f.key]}
                  onChange={e => change(f.key, e)}/>
                {f.unit !== "usd" && <span aria-hidden="true">{f.unit === "pct" ? "%" : f.unit}</span>}
              </span>
            </label>)}
          </div>
          <div className="horizon">
            <label htmlFor="years">Time horizon <strong>{years} {years === 1 ? "year" : "years"}</strong></label>
            <input id="years" type="range" min="1" max="30" value={years} onChange={e => setYears(Number(e.target.value))}/>
            <div><span>1 year</span><span>30 years</span></div>
          </div>
          {error && <p className="error" role="status">{error}</p>}
        </section>
        <section className="panel results" aria-labelledby="result-title">
          <div className="panel-head"><h2 id="result-title">Your projection</h2><span className="period">{years}-year view</span></div>
          {result && last ? <>
            <div className="summary" aria-live="polite">
              <p>{rounded === 0 ? "Estimated tie" : winning + " leads by"}</p>
              <strong>{money.format(Math.abs(rounded))}</strong>
              <small>{kind === "housing" ? "Estimated wealth difference after sale" : kind === "move" ? "Cumulative savings difference" : "Cumulative net earnings difference"}</small>
            </div>
            <div className="metrics">
              <div><span>{spec.baseline}</span><strong>{money.format(last.baseline)}</strong></div>
              <div><span>{spec.alternative}</span><strong>{money.format(last.alternative)}</strong></div>
              <div><span>First catch-up</span><strong>{result.crossover === null ? "None in range" : result.crossover + (result.crossover === 1 ? " month" : " months")}</strong></div>
            </div>
            <Projection key={kind + "-" + years} kind={kind} points={result.points}/>
          </> : <p className="empty">Correct the inputs to see your projection.</p>}
          <details><summary>How this estimate works</summary><p>{descriptions[kind]} First catch-up shows the first month the alternative reaches the baseline after trailing. All figures are illustrative nominal USD estimates.</p></details>
        </section>
      </div>
      <footer><span>FutureMe</span><span>Inputs stay in this tab. Reloading resets them.</span></footer>
    </main>
  </>;
}
