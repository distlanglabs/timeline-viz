import type { Chart, ChartDataset, Plugin } from "chart.js";
import type { TimelineTheme } from "./chartjs";
import type { TimelineBar } from "./model";

export interface TimelineEdge {
  from: string;
  to: string;
  status?: "default" | "active" | "muted" | "error";
  weight?: number;
}

export interface CausalTimelinePluginOptions {
  edges?: TimelineEdge[];
  selectedNodeId?: string | null;
  theme?: TimelineTheme;
  drawBehindBars?: boolean;
  edgeOpacity?: number;
}

type TimelineDataset = ChartDataset<"bar"> & { timelineBars?: TimelineBar[] };

type BarBox = {
  id: string;
  x: number;
  y: number;
  base: number;
  width: number;
  height: number;
};

export const causalTimelinePlugin: Plugin<"bar", CausalTimelinePluginOptions> = {
  id: "causalTimeline",
  beforeDatasetsDraw(chart, _args, options) {
    if (options?.drawBehindBars === false) {
      return;
    }
    drawCausalEdges(chart, options);
  },
  afterDatasetsDraw(chart, _args, options) {
    if (options?.drawBehindBars !== false) {
      return;
    }
    drawCausalEdges(chart, options);
  },
};

function drawCausalEdges(chart: Chart<"bar">, options?: CausalTimelinePluginOptions) {
  const edges = options?.edges ?? [];
  if (edges.length === 0) {
    return;
  }

  const boxes = collectBarBoxes(chart);
  if (boxes.size === 0) {
    return;
  }

  const colors = resolveEdgeColors(options?.theme ?? "light");
  const selectedNodeId = options?.selectedNodeId ?? null;
  const edgeOpacity = options?.edgeOpacity ?? 0.34;
  const ctx = chart.ctx;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const edge of edges) {
    const from = boxes.get(edge.from);
    const to = boxes.get(edge.to);
    if (!from || !to) {
      continue;
    }
    const selected = selectedNodeId ? edge.from === selectedNodeId || edge.to === selectedNodeId : false;
    const status = selected ? "active" : edge.status ?? "default";
    ctx.strokeStyle = status === "error" ? colors.error : status === "active" ? colors.active : colors.default;
    ctx.globalAlpha = status === "muted" ? 0.18 : selected ? 0.94 : edgeOpacity;
    ctx.lineWidth = Math.max(1.25, Math.min(4, edge.weight ?? 1)) + (selected ? 1 : 0);
    drawEdgePath(ctx, from, to);
  }

  ctx.restore();
}

function collectBarBoxes(chart: Chart<"bar">) {
  const boxes = new Map<string, BarBox>();
  chart.data.datasets.forEach((dataset, datasetIndex) => {
    const timelineBars = (dataset as TimelineDataset).timelineBars;
    if (!timelineBars) {
      return;
    }
    const meta = chart.getDatasetMeta(datasetIndex);
    meta.data.forEach((element, dataIndex) => {
      const bar = timelineBars[dataIndex];
      const props = element.getProps(["x", "y", "base", "width", "height"], true) as BarBox;
      if (bar && Number.isFinite(props.x) && Number.isFinite(props.y) && Number.isFinite(props.base)) {
        boxes.set(bar.id, { ...props, id: bar.id });
      }
    });
  });
  return boxes;
}

function drawEdgePath(ctx: CanvasRenderingContext2D, from: BarBox, to: BarBox) {
  const fromRight = Math.max(from.x, from.base);
  const toLeft = Math.min(to.x, to.base);
  const startX = fromRight;
  const startY = from.y;
  const endX = toLeft;
  const endY = to.y;
  const direction = endX >= startX ? 1 : -1;
  const gap = Math.max(16, Math.min(72, Math.abs(endX - startX) * 0.45));
  const controlX1 = startX + gap * direction;
  const controlX2 = endX - gap * direction;

  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.bezierCurveTo(controlX1, startY, controlX2, endY, endX, endY);
  ctx.stroke();

  const arrowSize = 4.5;
  const arrowDirection = direction === 1 ? 1 : -1;
  ctx.beginPath();
  ctx.moveTo(endX, endY);
  ctx.lineTo(endX - arrowSize * arrowDirection, endY - arrowSize);
  ctx.lineTo(endX - arrowSize * arrowDirection, endY + arrowSize);
  ctx.closePath();
  ctx.fillStyle = ctx.strokeStyle;
  ctx.fill();
}

function resolveEdgeColors(theme: TimelineTheme) {
  if (theme === "dark") {
    return {
      default: "rgba(203, 213, 225, 0.9)",
      active: "rgba(248, 250, 252, 0.98)",
      error: "rgba(248, 113, 113, 0.96)",
    };
  }
  return {
    default: "rgba(71, 85, 105, 0.82)",
    active: "rgba(15, 23, 42, 0.96)",
    error: "rgba(220, 38, 38, 0.92)",
  };
}
