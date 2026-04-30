import { getCategoryColor, formatCategoryLabel, TimelineVizTheme } from "../timeline/chartjs";

export interface TimelineLegendProps {
  categories: string[];
  theme?: TimelineVizTheme;
  className?: string;
  itemClassName?: string;
  swatchClassName?: string;
}

export function TimelineLegend({ categories, theme = "light", className, itemClassName, swatchClassName }: TimelineLegendProps) {
  const classes = ["timeline-viz-legend", className].filter(Boolean).join(" ");
  return (
    <div className={classes} data-timeline-viz="legend">
      {categories.map((category) => (
        <span className={["timeline-viz-legend-item", itemClassName].filter(Boolean).join(" ")} key={category}>
          <i className={swatchClassName} style={{ background: getCategoryColor(category, theme) }} />
          {formatCategoryLabel(category)}
        </span>
      ))}
    </div>
  );
}
