import { TimelineBar } from "../timeline/model";
import { formatDurationMs, formatRelativeTime } from "../timeline/format";
import { formatCategoryLabel } from "../timeline/chartjs";

export interface LongestTasksProps {
  bars: TimelineBar[];
  selectedBarId?: string | null;
  onSelectBar?: (barId: string) => void;
  className?: string;
}

export function LongestTasks({ bars, selectedBarId = null, onSelectBar, className }: LongestTasksProps) {
  if (bars.length === 0) {
    return <p className="timeline-viz-muted">No timed tasks recorded.</p>;
  }
  const classes = ["timeline-viz-longest-list", className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      {bars.map((bar, index) => (
        <button className="timeline-viz-longest-task" data-selected={bar.id === selectedBarId} key={bar.id} type="button" onClick={() => onSelectBar?.(bar.id)}>
          <span>{index + 1}</span>
          <strong>{bar.label}</strong>
          <small>{formatDurationMs(bar.durationMs)} · {formatCategoryLabel(bar.category)} · {formatRelativeTime(bar.startMs)} to {formatRelativeTime(bar.endMs)}</small>
        </button>
      ))}
    </div>
  );
}
