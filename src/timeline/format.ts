export function formatDurationMs(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    return "-";
  }
  const hours = Math.floor(value / 3600000);
  const minutes = Math.floor(value % 3600000 / 60000);
  const seconds = Math.floor(value % 60000 / 1000);
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

export function formatRelativeTime(value: number) {
  if (!Number.isFinite(value)) {
    return "+0s";
  }
  return `+${formatDurationMs(Math.max(0, value))}`;
}

export function formatTimelineTick(value: number, totalMs: number) {
  const safeValue = Math.max(0, Number(value) || 0);
  if (totalMs < 2 * 60 * 1000) {
    return `+${Math.round(safeValue / 1000)}s`;
  }
  if (totalMs < 2 * 60 * 60 * 1000) {
    const minutes = Math.floor(safeValue / 60000);
    const seconds = Math.floor(safeValue % 60000 / 1000);
    return seconds > 0 ? `+${minutes}m ${seconds}s` : `+${minutes}m`;
  }
  const hours = Math.floor(safeValue / 3600000);
  const minutes = Math.floor(safeValue % 3600000 / 60000);
  return minutes > 0 ? `+${hours}h ${minutes}m` : `+${hours}h`;
}

export function formatClockTime(value: number) {
  if (!Number.isFinite(value)) {
    return "-";
  }
  return new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });
}

export function formatTimelineClockTick(value: number, totalMs: number) {
  if (!Number.isFinite(value)) {
    return "-";
  }
  const date = new Date(value);
  if (totalMs < 2 * 60 * 60 * 1000) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });
  }
  if (totalMs < 24 * 60 * 60 * 1000) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  return date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric" });
}

export function formatPercent(value: number) {
  if (!Number.isFinite(value)) {
    return "0%";
  }
  return `${Math.round(value)}%`;
}
