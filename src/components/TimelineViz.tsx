import { useMemo } from "react";
import { TimelineVizTheme } from "../timeline/chartjs";
import { TimelineEdge } from "../timeline/causalTimelinePlugin";
import { buildTimelineModel } from "../timeline/layout";
import { TimelineModel, TimelineVizData } from "../timeline/model";
import { WaterfallTimeline } from "./WaterfallTimeline";

export type TimelineVizView = "waterfall" | "waterfall-with-edges" | WaterfallViewConfig;

export interface WaterfallViewConfig {
  type: "waterfall";
  preset?: "default" | "with-edges";
  options?: {
    showEdges?: boolean;
    edgeOpacity?: number;
    drawEdgesBehindBars?: boolean;
  };
}

export interface TimelineVizProps {
  data: TimelineVizData;
  view?: TimelineVizView;
  edges?: TimelineEdge[];
  selectedId?: string | null;
  theme?: TimelineVizTheme;
  absoluteStartMs?: number;
  minHeight?: number;
  minWidth?: number;
  className?: string;
  onSelect?: (id: string) => void;
}

export function TimelineViz({
  data,
  view = "waterfall",
  edges = [],
  selectedId = null,
  theme = "light",
  absoluteStartMs = 0,
  minHeight,
  minWidth,
  className,
  onSelect,
}: TimelineVizProps) {
  const model = useMemo(() => resolveModel(data), [data]);
  const resolvedView = resolveWaterfallView(view);

  return <WaterfallTimeline
    model={model}
    selectedBarId={selectedId}
    theme={theme}
    absoluteStartMs={absoluteStartMs}
    edges={edges}
    showEdges={resolvedView.showEdges}
    drawEdgesBehindBars={resolvedView.drawEdgesBehindBars}
    edgeOpacity={resolvedView.edgeOpacity}
    minHeight={minHeight}
    minWidth={minWidth}
    className={className}
    onSelectBar={onSelect}
  />;
}

function resolveModel(data: TimelineVizData): TimelineModel {
  if (data.model) {
    return data.model;
  }
  return buildTimelineModel(data.rows ?? [], data.fallbackEndMs);
}

function resolveWaterfallView(view: TimelineVizView) {
  if (view === "waterfall") {
    return { showEdges: false, drawEdgesBehindBars: true, edgeOpacity: undefined as number | undefined };
  }
  if (view === "waterfall-with-edges") {
    return { showEdges: true, drawEdgesBehindBars: true, edgeOpacity: undefined as number | undefined };
  }
  const presetShowsEdges = view.preset === "with-edges";
  return {
    showEdges: view.options?.showEdges ?? presetShowsEdges,
    drawEdgesBehindBars: view.options?.drawEdgesBehindBars ?? true,
    edgeOpacity: view.options?.edgeOpacity,
  };
}
