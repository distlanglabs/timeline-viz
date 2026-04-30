export interface TimelineTooltipField {
  label: string;
  value: string;
}

export interface TimelineBar {
  id: string;
  rowId: string;
  laneId: string;
  label: string;
  category: string;
  status?: string;
  startMs: number;
  endMs: number;
  durationMs: number;
  tooltip?: TimelineTooltipField[];
  metadata?: unknown;
}

export interface TimelineRow {
  id: string;
  label: string;
  groupLabel?: string;
  bars: TimelineBar[];
}

export interface TimelineModel {
  startMs: number;
  endMs: number;
  rows: TimelineRow[];
}

export interface TimelineInputBar {
  id: string;
  rowId?: string;
  label: string;
  category?: string;
  status?: string;
  startMs: number;
  endMs: number;
  durationMs?: number;
  tooltip?: TimelineTooltipField[];
  metadata?: unknown;
}

export interface TimelineVizData {
  rows?: TimelineRowInput[];
  model?: TimelineModel;
  fallbackEndMs?: number;
}

export interface TimelineRowInput {
  id: string;
  label: string;
  groupLabel?: string;
  bars: TimelineInputBar[];
}
