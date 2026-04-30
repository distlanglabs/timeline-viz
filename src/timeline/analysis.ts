import { TimelineBar, TimelineModel } from "./model";

export interface CategoryDuration {
  category: string;
  durationMs: number;
  percent: number;
}

export interface ConcurrencySummary {
  peakConcurrency: number;
  observedTaskTimeMs: number;
  wallClockMs: number;
  parallelismRatio: number;
}

export function findLongestBars(model: TimelineModel, limit = 5) {
  return getBars(model)
    .filter((bar) => bar.category !== "idle/unknown")
    .sort((left, right) => right.durationMs - left.durationMs || left.startMs - right.startMs)
    .slice(0, limit);
}

export function calculateCategoryDurations(model: TimelineModel): CategoryDuration[] {
  const durations = new Map<string, number>();
  for (const bar of getBars(model)) {
    durations.set(bar.category, (durations.get(bar.category) ?? 0) + bar.durationMs);
  }
  const total = [...durations.values()].reduce((sum, value) => sum + value, 0);
  return [...durations.entries()]
    .map(([category, durationMs]) => ({
      category,
      durationMs,
      percent: total > 0 ? durationMs / total * 100 : 0,
    }))
    .sort((left, right) => right.durationMs - left.durationMs || left.category.localeCompare(right.category));
}

export function calculateConcurrency(model: TimelineModel): ConcurrencySummary {
  const bars = getBars(model).filter((bar) => bar.category !== "idle/unknown");
  const observedTaskTimeMs = bars.reduce((sum, bar) => sum + bar.durationMs, 0);
  const wallClockMs = Math.max(1, model.endMs - model.startMs);
  const events = bars.flatMap((bar) => [
    { at: bar.startMs, delta: 1 },
    { at: bar.endMs, delta: -1 },
  ]).sort((left, right) => left.at - right.at || left.delta - right.delta);
  let current = 0;
  let peakConcurrency = 0;
  for (const event of events) {
    current += event.delta;
    peakConcurrency = Math.max(peakConcurrency, current);
  }
  return {
    peakConcurrency,
    observedTaskTimeMs,
    wallClockMs,
    parallelismRatio: observedTaskTimeMs / wallClockMs,
  };
}

export function insertIdleGaps(model: TimelineModel, minGapMs = 5000): TimelineModel {
  return {
    ...model,
    rows: model.rows.map((row) => {
      const bars = [...row.bars].sort((left, right) => left.startMs - right.startMs || left.endMs - right.endMs);
      const gaps: TimelineBar[] = [];
      let coveredEnd = 0;
      for (const bar of bars) {
        if (bar.startMs - coveredEnd >= minGapMs) {
          gaps.push({
            id: `${row.id}:idle:${coveredEnd}:${bar.startMs}`,
            rowId: row.id,
            laneId: `${row.id}:idle`,
            label: "Idle/unknown",
            category: "idle/unknown",
            status: "unknown",
            startMs: coveredEnd,
            endMs: bar.startMs,
            durationMs: bar.startMs - coveredEnd,
          });
        }
        coveredEnd = Math.max(coveredEnd, bar.endMs);
      }
      return { ...row, bars: [...bars, ...gaps] };
    }),
  };
}

export function getBars(model: TimelineModel) {
  return model.rows.flatMap((row) => row.bars);
}
