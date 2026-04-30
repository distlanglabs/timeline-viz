import { TimelineBar, TimelineInputBar, TimelineModel, TimelineRow, TimelineRowInput } from "./model";

export function buildTimelineModel(rows: TimelineRowInput[], fallbackEndMs = 1): TimelineModel {
  const laidOutRows = rows.map((row) => ({
    id: row.id,
    label: row.label,
    groupLabel: row.groupLabel,
    bars: assignOverlapLanes(row.id, row.bars),
  }));
  const bars = laidOutRows.flatMap((row) => row.bars);
  const maxEndMs = bars.reduce((max, bar) => Math.max(max, bar.endMs), Math.max(1, fallbackEndMs));
  return {
    startMs: 0,
    endMs: maxEndMs,
    rows: laidOutRows,
  };
}

export function assignOverlapLanes(rowId: string, inputBars: TimelineInputBar[]): TimelineBar[] {
  const sorted = [...inputBars]
    .map((bar) => normalizeBar(rowId, bar))
    .sort((left, right) => left.startMs - right.startMs || left.endMs - right.endMs || left.id.localeCompare(right.id));
  const laneEnds: number[] = [];
  return sorted.map((bar) => {
    const laneIndex = laneEnds.findIndex((endMs) => endMs <= bar.startMs);
    const nextLaneIndex = laneIndex >= 0 ? laneIndex : laneEnds.length;
    laneEnds[nextLaneIndex] = bar.endMs;
    return {
      ...bar,
      laneId: `${bar.rowId}:lane:${nextLaneIndex + 1}`,
    };
  });
}

export function flattenTimelineRows(model: TimelineModel) {
  return model.rows.flatMap((row) => splitRowByLane(row));
}

function splitRowByLane(row: TimelineRow) {
  const lanes = new Map<string, TimelineBar[]>();
  for (const bar of row.bars) {
    const current = lanes.get(bar.laneId) ?? [];
    current.push(bar);
    lanes.set(bar.laneId, current);
  }
  return [...lanes.entries()].map(([laneId, bars], index) => ({
    id: laneId,
    label: index === 0 ? row.label : "",
    rowLabel: row.label,
    laneLabel: `Lane ${index + 1}`,
    bars,
  }));
}

function normalizeBar(defaultRowId: string, bar: TimelineInputBar): Omit<TimelineBar, "laneId"> {
  const rowId = bar.rowId || defaultRowId;
  const startMs = Math.max(0, bar.startMs);
  const endMs = Math.max(startMs + 1, bar.endMs);
  return {
    ...bar,
    rowId,
    category: bar.category || "system_event",
    startMs,
    endMs,
    durationMs: bar.durationMs && bar.durationMs > 0 ? bar.durationMs : endMs - startMs,
  };
}
