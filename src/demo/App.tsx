import { useMemo, useState } from "react";
import {
  buildTimelineModel,
  calculateCategoryDurations,
  calculateConcurrency,
  findLongestBars,
  LongestTasks,
  TimeBreakdown,
  TimelineLegend,
  TimelineTheme,
  TimelineViz,
  TimelineVizView,
} from "../index";
import "../styles.css";
import "./demo.css";
import { demoData, demoEdges } from "./demoData";

export function App() {
  const [theme, setTheme] = useState<TimelineTheme>("light");
  const [view, setView] = useState<TimelineVizView>("waterfall-with-edges");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const model = useMemo(() => buildTimelineModel(demoData.rows ?? [], demoData.fallbackEndMs), []);
  const categories = useMemo(() => calculateCategoryDurations(model), [model]);
  const concurrency = useMemo(() => calculateConcurrency(model), [model]);
  const longest = useMemo(() => findLongestBars(model, 4), [model]);

  return (
    <main className="demo-shell" data-theme={theme}>
      <section className="demo-hero">
        <div>
          <p className="demo-eyebrow">@distlang/timeline-viz</p>
          <h1>Timeline Viz Demo</h1>
          <p>V1 supports waterfall timelines and waterfall timelines with causal edges.</p>
        </div>
        <div className="demo-actions">
          <button type="button" onClick={() => setTheme((value) => value === "light" ? "dark" : "light")}>{theme === "light" ? "Dark" : "Light"} theme</button>
          <button type="button" onClick={() => setView("waterfall")}>Waterfall</button>
          <button type="button" onClick={() => setView("waterfall-with-edges")}>With edges</button>
        </div>
      </section>

      <section className="demo-panel">
        <div className="demo-panel-header">
          <div>
            <p className="demo-eyebrow">Current view</p>
            <h2>{typeof view === "string" ? view : view.type}</h2>
          </div>
          {selectedId ? <span className="demo-selected">Selected: {selectedId}</span> : <span className="demo-selected">Click a bar</span>}
        </div>
        <TimelineLegend categories={categories.map((category) => category.category)} theme={theme} />
        <TimelineViz data={demoData} view={view} edges={demoEdges} selectedId={selectedId} theme={theme} onSelect={setSelectedId} />
      </section>

      <section className="demo-panel">
        <h2>Analysis Helpers</h2>
        <TimeBreakdown categories={categories} concurrency={concurrency} />
        <LongestTasks bars={longest} selectedBarId={selectedId} onSelectBar={setSelectedId} />
      </section>
    </main>
  );
}
