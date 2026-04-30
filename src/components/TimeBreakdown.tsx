import { CategoryDuration, ConcurrencySummary } from "../timeline/analysis";
import { formatCategoryLabel } from "../timeline/chartjs";
import { formatDurationMs, formatPercent } from "../timeline/format";

export interface TimeBreakdownProps {
  categories: CategoryDuration[];
  concurrency: ConcurrencySummary;
  className?: string;
}

export function TimeBreakdown({ categories, concurrency, className }: TimeBreakdownProps) {
  const classes = ["timeline-viz-breakdown-grid", className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      <div className="timeline-viz-breakdown-card">
        <h3>Where Time Went</h3>
        <div className="timeline-viz-breakdown-list">
          {categories.length === 0 ? <p className="timeline-viz-muted">No timed categories recorded.</p> : categories.map((category) => (
            <div className="timeline-viz-breakdown-row" key={category.category}>
              <span>{formatCategoryLabel(category.category)}</span>
              <strong>{formatDurationMs(category.durationMs)}</strong>
              <small>{formatPercent(category.percent)}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="timeline-viz-breakdown-card">
        <h3>Parallelism</h3>
        <div className="timeline-viz-breakdown-list">
          <div className="timeline-viz-breakdown-row"><span>Peak concurrency</span><strong>{concurrency.peakConcurrency}</strong><small>tasks</small></div>
          <div className="timeline-viz-breakdown-row"><span>Observed task time</span><strong>{formatDurationMs(concurrency.observedTaskTimeMs)}</strong><small>sum</small></div>
          <div className="timeline-viz-breakdown-row"><span>Wall-clock time</span><strong>{formatDurationMs(concurrency.wallClockMs)}</strong><small>elapsed</small></div>
          <div className="timeline-viz-breakdown-row"><span>Parallelism ratio</span><strong>{concurrency.parallelismRatio.toFixed(1)}x</strong><small>observed</small></div>
        </div>
      </div>
    </div>
  );
}
