import type { ActiveElement, ChartData, ChartEvent, ChartOptions, ScriptableContext, TooltipItem } from "chart.js";
import type { CausalTimelinePluginOptions, TimelineEdge } from "./causalTimelinePlugin";
import { flattenTimelineRows } from "./layout";
import { TimelineBar, TimelineModel } from "./model";
import { formatClockTime, formatDurationMs, formatTimelineClockTick, formatTimelineTick } from "./format";

export type TimelineTheme = "light" | "dark";
export type TimelineVizTheme = TimelineTheme | TimelineVizThemeConfig;

export interface TimelineVizThemeConfig {
  mode?: TimelineTheme;
  colors?: Partial<TimelineVizThemeColors>;
  categoryColors?: Record<string, Partial<TimelineCategoryColor>>;
}

export interface TimelineVizThemeColors {
  tick: string;
  grid: string;
  tooltipBackground: string;
  tooltipText: string;
  tooltipBorder: string;
  selected: string;
  edgeDefault: string;
  edgeActive: string;
  edgeError: string;
}

export interface TimelineCategoryColor {
  light: string;
  dark: string;
  borderLight: string;
  borderDark: string;
}

export interface ResolvedTimelineVizTheme {
  mode: TimelineTheme;
  colors: TimelineVizThemeColors;
  categoryColors: Record<string, TimelineCategoryColor>;
}

export type TimelineChartPoint = { x: [number, number]; y: string };

export interface TimelineChartOptionsConfig {
  absoluteStartMs?: number;
  onSelectBar?: (barId: string) => void;
  edges?: TimelineEdge[];
  selectedBarId?: string | null;
  showEdges?: boolean;
  drawEdgesBehindBars?: boolean;
  edgeOpacity?: number;
}

const categoryColors: Record<string, TimelineCategoryColor> = {
  llm_call: { light: "rgba(99, 102, 241, 0.78)", dark: "rgba(129, 140, 248, 0.86)", borderLight: "rgb(79, 70, 229)", borderDark: "rgb(165, 180, 252)" },
  tool_call: { light: "rgba(245, 158, 11, 0.78)", dark: "rgba(251, 191, 36, 0.86)", borderLight: "rgb(217, 119, 6)", borderDark: "rgb(252, 211, 77)" },
  file_edit: { light: "rgba(34, 197, 94, 0.78)", dark: "rgba(74, 222, 128, 0.86)", borderLight: "rgb(22, 163, 74)", borderDark: "rgb(134, 239, 172)" },
  retry: { light: "rgba(249, 115, 22, 0.82)", dark: "rgba(251, 146, 60, 0.9)", borderLight: "rgb(234, 88, 12)", borderDark: "rgb(253, 186, 116)" },
  error: { light: "rgba(239, 68, 68, 0.86)", dark: "rgba(248, 113, 113, 0.92)", borderLight: "rgb(220, 38, 38)", borderDark: "rgb(252, 165, 165)" },
  system_event: { light: "rgba(100, 116, 139, 0.72)", dark: "rgba(148, 163, 184, 0.8)", borderLight: "rgb(71, 85, 105)", borderDark: "rgb(203, 213, 225)" },
  "idle/unknown": { light: "rgba(148, 163, 184, 0.24)", dark: "rgba(148, 163, 184, 0.2)", borderLight: "rgba(100, 116, 139, 0.42)", borderDark: "rgba(203, 213, 225, 0.28)" },
  plan: { light: "rgba(180, 83, 9, 0.78)", dark: "rgba(217, 119, 6, 0.88)", borderLight: "rgb(146, 64, 14)", borderDark: "rgb(245, 158, 11)" },
  build: { light: "rgba(59, 130, 246, 0.78)", dark: "rgba(96, 165, 250, 0.86)", borderLight: "rgb(37, 99, 235)", borderDark: "rgb(147, 197, 253)" },
  review: { light: "rgba(168, 85, 247, 0.78)", dark: "rgba(192, 132, 252, 0.86)", borderLight: "rgb(147, 51, 234)", borderDark: "rgb(216, 180, 254)" },
  chat: { light: "rgba(14, 165, 233, 0.78)", dark: "rgba(56, 189, 248, 0.86)", borderLight: "rgb(2, 132, 199)", borderDark: "rgb(125, 211, 252)" },
  interaction: { light: "rgba(99, 102, 241, 0.78)", dark: "rgba(129, 140, 248, 0.86)", borderLight: "rgb(79, 70, 229)", borderDark: "rgb(165, 180, 252)" },
};

export function buildTimelineChartData(model: TimelineModel, selectedBarId: string | null, theme: ResolvedTimelineVizTheme): ChartData<"bar", TimelineChartPoint[], string> {
  const lanes = flattenTimelineRows(model);
  const barsByCategory = new Map<string, { data: TimelineChartPoint[]; bars: TimelineBar[] }>();
  lanes.forEach((lane) => {
    const laneLabel = lane.label || `${lane.rowLabel} ${lane.laneLabel}`;
    for (const bar of lane.bars) {
      const category = bar.status === "error" || bar.status === "failed" ? "error" : bar.category;
      const current = barsByCategory.get(category) ?? { data: [], bars: [] };
      current.data.push({ x: [bar.startMs, bar.endMs], y: laneLabel });
      current.bars.push(bar);
      barsByCategory.set(category, current);
    }
  });
  return {
    labels: lanes.map((lane) => lane.label || lane.laneLabel),
    datasets: [...barsByCategory.entries()].map(([category, value]) => ({
      label: formatCategoryLabel(category),
      data: value.data,
      borderWidth: value.bars.map((bar) => bar.id === selectedBarId ? 3 : 1),
      borderSkipped: false,
      borderRadius: 7,
      barPercentage: 0.72,
      categoryPercentage: 0.82,
      backgroundColor: (context: ScriptableContext<"bar">) => resolveColor(category, theme, false, value.bars[context.dataIndex]?.id === selectedBarId),
      borderColor: (context: ScriptableContext<"bar">) => resolveColor(category, theme, true, value.bars[context.dataIndex]?.id === selectedBarId),
      timelineBars: value.bars,
    })),
  };
}

export function buildTimelineChartOptions(model: TimelineModel, theme: ResolvedTimelineVizTheme, config: TimelineChartOptionsConfig = {}): ChartOptions<"bar"> {
  const absoluteStartMs = config.absoluteStartMs ?? 0;
  const colors = theme.colors;
  return {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    onClick: config.onSelectBar ? (_event: ChartEvent, elements: ActiveElement[], chart) => {
      const element = elements[0];
      const dataset = element ? chart.data.datasets[element.datasetIndex] as { timelineBars?: TimelineBar[] } : undefined;
      const bar = dataset?.timelineBars?.[element?.index ?? -1];
      if (bar) {
        config.onSelectBar?.(bar.id);
      }
    } : undefined,
    plugins: {
      legend: {
        display: false,
      },
      ...({
        causalTimeline: {
          edges: config.showEdges === false ? [] : config.edges ?? [],
          selectedNodeId: config.selectedBarId ?? null,
          theme,
          drawBehindBars: config.drawEdgesBehindBars ?? true,
          edgeOpacity: config.edgeOpacity,
        } satisfies CausalTimelinePluginOptions,
      } as Record<string, unknown>),
      tooltip: {
        backgroundColor: colors.tooltipBackground,
        titleColor: colors.tooltipText,
        bodyColor: colors.tooltipText,
        borderColor: colors.tooltipBorder,
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
        callbacks: {
          title: (items) => {
            const bar = getTimelineBar(items[0]);
            return bar?.label ?? "Task";
          },
          label: (item) => {
            const bar = getTimelineBar(item);
            if (!bar) {
              return "";
            }
            const absoluteStart = absoluteStartMs > 0 ? formatClockTime(absoluteStartMs + bar.startMs) : `+${formatDurationMs(bar.startMs)}`;
            const absoluteEnd = absoluteStartMs > 0 ? formatClockTime(absoluteStartMs + bar.endMs) : `+${formatDurationMs(bar.endMs)}`;
            return `${formatDurationMs(bar.durationMs)} from ${absoluteStart} to ${absoluteEnd}`;
          },
          afterBody: (items) => {
            const bar = getTimelineBar(items[0]);
            return bar?.tooltip?.map((field) => `${field.label}: ${field.value}`) ?? [];
          },
        },
      },
    },
    scales: {
      x: {
        type: "linear",
        min: model.startMs,
        max: model.endMs,
        grid: { color: colors.grid },
        ticks: {
          color: colors.tick,
          maxTicksLimit: 8,
          callback: (value) => absoluteStartMs > 0
            ? formatTimelineClockTick(absoluteStartMs + Number(value), model.endMs - model.startMs)
            : formatTimelineTick(Number(value), model.endMs - model.startMs),
        },
        title: {
          display: true,
          text: absoluteStartMs > 0 ? "Wall-clock time" : "Elapsed time",
          color: colors.tick,
        },
      },
      y: {
        stacked: true,
        grid: { display: false },
        ticks: { color: colors.tick },
      },
    },
  };
}

export function getCategoryColor(category: string, theme: TimelineVizTheme = "light", root?: HTMLElement | null) {
  return resolveColor(category, resolveTimelineVizTheme(theme, root), false, false);
}

export function formatCategoryLabel(category: string) {
  return category.replace(/_/g, " ").replace(/\b\w/g, (value) => value.toUpperCase());
}

function getTimelineBar(item: TooltipItem<"bar"> | undefined): TimelineBar | undefined {
  const dataset = item?.dataset as { timelineBars?: TimelineBar[] } | undefined;
  return dataset?.timelineBars?.[item?.dataIndex ?? -1];
}

export function resolveTimelineVizTheme(theme: TimelineVizTheme = "light", root?: HTMLElement | null): ResolvedTimelineVizTheme {
  const mode = typeof theme === "string" ? theme : theme.mode ?? "light";
  const defaultColors = defaultThemeColors(mode);
  const inputColors = typeof theme === "string" ? {} : theme.colors ?? {};
  const inputCategoryColors = typeof theme === "string" ? {} : theme.categoryColors ?? {};
  const mergedCategoryColors = Object.fromEntries(Object.entries(categoryColors).map(([category, colors]) => [category, {
    ...colors,
    ...inputCategoryColors[category],
  }])) as Record<string, TimelineCategoryColor>;
  return {
    mode,
    colors: resolveThemeColors({ ...defaultColors, ...inputColors }, root),
    categoryColors: Object.fromEntries(Object.entries(mergedCategoryColors).map(([category, colors]) => [category, resolveCategoryColor(colors, root)])) as Record<string, TimelineCategoryColor>,
  };
}

function defaultThemeColors(mode: TimelineTheme): TimelineVizThemeColors {
  return mode === "dark"
    ? { tick: "rgba(226, 232, 240, 0.86)", grid: "rgba(148, 163, 184, 0.16)", tooltipBackground: "rgba(15, 23, 42, 0.96)", tooltipText: "rgba(241, 245, 249, 0.98)", tooltipBorder: "rgba(148, 163, 184, 0.25)", selected: "rgb(248, 250, 252)", edgeDefault: "rgba(203, 213, 225, 0.9)", edgeActive: "rgba(248, 250, 252, 0.98)", edgeError: "rgba(248, 113, 113, 0.96)" }
    : { tick: "rgba(51, 65, 85, 0.88)", grid: "rgba(148, 163, 184, 0.22)", tooltipBackground: "rgba(255, 255, 255, 0.98)", tooltipText: "rgba(15, 23, 42, 0.98)", tooltipBorder: "rgba(148, 163, 184, 0.35)", selected: "rgb(15, 23, 42)", edgeDefault: "rgba(71, 85, 105, 0.82)", edgeActive: "rgba(15, 23, 42, 0.96)", edgeError: "rgba(220, 38, 38, 0.92)" };
}

function resolveThemeColors(colors: TimelineVizThemeColors, root?: HTMLElement | null): TimelineVizThemeColors {
  return Object.fromEntries(Object.entries(colors).map(([key, value]) => [key, resolveCssColor(value, root)])) as unknown as TimelineVizThemeColors;
}

function resolveCategoryColor(colors: TimelineCategoryColor, root?: HTMLElement | null): TimelineCategoryColor {
  return Object.fromEntries(Object.entries(colors).map(([key, value]) => [key, resolveCssColor(value, root)])) as unknown as TimelineCategoryColor;
}

function resolveCssColor(value: string, root?: HTMLElement | null) {
  const match = value.match(/^var\((--[\w-]+)(?:,\s*([^)]*))?\)$/);
  if (!match || typeof window === "undefined") {
    return value;
  }
  const resolved = window.getComputedStyle(root ?? document.documentElement).getPropertyValue(match[1]).trim();
  return resolved || match[2]?.trim() || value;
}

function resolveColor(category: string, theme: ResolvedTimelineVizTheme, border: boolean, selected: boolean) {
  const colors = theme.categoryColors[category] ?? theme.categoryColors.system_event;
  if (selected) {
    return theme.colors.selected;
  }
  if (border) {
    return theme.mode === "dark" ? colors.borderDark : colors.borderLight;
  }
  return theme.mode === "dark" ? colors.dark : colors.light;
}
