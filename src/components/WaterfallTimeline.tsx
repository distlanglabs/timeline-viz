import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { buildTimelineChartData, buildTimelineChartOptions, TimelineTheme } from "../timeline/chartjs";
import { causalTimelinePlugin, TimelineEdge } from "../timeline/causalTimelinePlugin";
import { TimelineModel } from "../timeline/model";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, causalTimelinePlugin);

export interface WaterfallTimelineProps {
  model: TimelineModel;
  selectedBarId?: string | null;
  theme?: TimelineTheme;
  absoluteStartMs?: number;
  edges?: TimelineEdge[];
  showEdges?: boolean;
  drawEdgesBehindBars?: boolean;
  edgeOpacity?: number;
  minHeight?: number;
  minWidth?: number;
  className?: string;
  onSelectBar?: (barId: string) => void;
}

export function WaterfallTimeline({
  model,
  selectedBarId = null,
  theme = "light",
  absoluteStartMs = 0,
  edges = [],
  showEdges = false,
  drawEdgesBehindBars = true,
  edgeOpacity,
  minHeight,
  minWidth = 760,
  className,
  onSelectBar,
}: WaterfallTimelineProps) {
  const laneCount = model.rows.reduce((count, row) => count + new Set(row.bars.map((bar) => bar.laneId)).size, 0);
  const resolvedMinHeight = minHeight ?? Math.max(240, laneCount * 42 + 96);
  const classes = ["timeline-viz-chart", className].filter(Boolean).join(" ");
  return (
    <div className={classes} data-theme={theme} style={{ minHeight: resolvedMinHeight }}>
      <div className="timeline-viz-chart-mount" style={{ minWidth }}>
        <Bar
          key={`${model.endMs}-${selectedBarId ?? "none"}-${theme}-${showEdges ? edges.length : 0}`}
          redraw
          data={buildTimelineChartData(model, selectedBarId, theme)}
          options={buildTimelineChartOptions(model, theme, {
            absoluteStartMs,
            onSelectBar,
            edges,
            selectedBarId,
            showEdges,
            drawEdgesBehindBars,
            edgeOpacity,
          })}
        />
      </div>
    </div>
  );
}
