import { getCategoryColor, formatCategoryLabel, TimelineTheme } from "../timeline/chartjs";

export interface TimelineLegendProps {
  categories: string[];
  theme?: TimelineTheme;
  className?: string;
}

export function TimelineLegend({ categories, theme = "light", className }: TimelineLegendProps) {
  const classes = ["timeline-viz-legend", className].filter(Boolean).join(" ");
  return (
    <div className={classes} data-theme={theme}>
      {categories.map((category) => (
        <span className="timeline-viz-legend-item" key={category}>
          <i style={{ background: getCategoryColor(category, theme) }} />
          {formatCategoryLabel(category)}
        </span>
      ))}
    </div>
  );
}
