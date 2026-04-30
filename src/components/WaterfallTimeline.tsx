import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from "chart.js";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Bar } from "react-chartjs-2";
import { buildTimelineChartData, buildTimelineChartOptions, resolveTimelineVizTheme, TimelineVizTheme } from "../timeline/chartjs";
import { causalTimelinePlugin, TimelineEdge } from "../timeline/causalTimelinePlugin";
import { TimelineModel } from "../timeline/model";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, causalTimelinePlugin);

export interface WaterfallTimelineProps {
  model: TimelineModel;
  selectedBarId?: string | null;
  theme?: TimelineVizTheme;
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
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const laneCount = model.rows.reduce((count, row) => count + new Set(row.bars.map((bar) => bar.laneId)).size, 0);
  const resolvedMinHeight = minHeight ?? Math.max(240, laneCount * 42 + 96);
  const classes = ["timeline-viz-chart", className].filter(Boolean).join(" ");
  const resolvedTheme = useMemo(() => resolveTimelineVizTheme(theme, rootRef.current), [theme, mounted]);

  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div ref={rootRef} className={classes} data-timeline-viz="waterfall" data-theme={resolvedTheme.mode} style={{ minHeight: resolvedMinHeight }}>
      <div className="timeline-viz-chart-mount" data-timeline-viz-mount style={{ minWidth }}>
        <Bar
          key={`${model.endMs}-${selectedBarId ?? "none"}-${resolvedTheme.mode}-${mounted ? "mounted" : "initial"}-${showEdges ? edges.length : 0}`}
          redraw
          data={buildTimelineChartData(model, selectedBarId, resolvedTheme)}
          options={buildTimelineChartOptions(model, resolvedTheme, {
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
