import type { TimelineEdge, TimelineVizData } from "../index";

export const demoData: TimelineVizData = {
  rows: [
    {
      id: "agent",
      label: "Agent",
      bars: [
        { id: "plan", label: "Plan response", category: "llm_call", startMs: 0, endMs: 4200, tooltip: [{ label: "Model", value: "gpt-5.5" }] },
        { id: "search", label: "Search codebase", category: "tool_call", startMs: 4400, endMs: 6200, tooltip: [{ label: "Tool", value: "grep" }] },
        { id: "read", label: "Read implementation", category: "tool_call", startMs: 5000, endMs: 7600, tooltip: [{ label: "Tool", value: "read" }] },
        { id: "edit", label: "Patch timeline", category: "file_edit", startMs: 7900, endMs: 11200 },
        { id: "verify", label: "Run build", category: "build", startMs: 11800, endMs: 16000, status: "success" },
      ],
    },
    {
      id: "reviewer",
      label: "Reviewer",
      bars: [
        { id: "review", label: "Review changes", category: "review", startMs: 12200, endMs: 14600 },
        { id: "fix", label: "Fix type issue", category: "file_edit", startMs: 14800, endMs: 16800 },
      ],
    },
  ],
  fallbackEndMs: 18000,
};

export const demoEdges: TimelineEdge[] = [
  { from: "plan", to: "search" },
  { from: "plan", to: "read" },
  { from: "read", to: "edit" },
  { from: "edit", to: "verify" },
  { from: "verify", to: "review" },
  { from: "review", to: "fix" },
];
