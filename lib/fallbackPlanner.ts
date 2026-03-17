import { AIChartPlan, DatasetSchema, QueryHistoryItem } from "@/lib/types";

const languageValues = [
  "english",
  "hindi",
  "spanish",
  "french",
  "urdu",
  "japanese",
  "german",
  "arabic"
];

const pickByKeyword = (columns: string[], query: string): string | undefined => {
  const normalized = query.toLowerCase();
  return columns.find((column) => normalized.includes(column.toLowerCase()));
};

const inferChartType = (query: string, hasTime: boolean): AIChartPlan["chartType"] => {
  const q = query.toLowerCase();
  if (q.includes("trend") || q.includes("over time") || q.includes("timeline")) return "line";
  if (q.includes("share") || q.includes("percentage") || q.includes("portion")) return "pie";
  if (q.includes("distribution") || q.includes("histogram")) return "histogram";
  if (hasTime) return "line";
  return "bar";
};

const inferAggregation = (query: string, yAxis?: string): AIChartPlan["aggregation"] => {
  const q = query.toLowerCase();
  if (q.includes("average") || q.includes("avg")) return "avg";
  if (q.includes("count") || q.includes("how many") || q.includes("number of") || !yAxis) return "count";
  return "sum";
};

const titleCase = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

const inferFilter = (query: string, schema: DatasetSchema): AIChartPlan["filter"] => {
  const q = query.toLowerCase();
  if (!q.includes("only")) return null;

  const languageColumn = schema.dimensions.find((d) => d.toLowerCase().includes("language"));
  if (languageColumn) {
    const matchedLang = languageValues.find((lang) => q.includes(lang));
    if (matchedLang) {
      return {
        column: languageColumn,
        value: titleCase(matchedLang)
      };
    }
  }

  const regionColumn = schema.dimensions.find((d) => d.toLowerCase().includes("region"));
  if (regionColumn) {
    const match = q.match(/only\s+(?:show\s+)?([a-z]{2})\b/i);
    if (match?.[1]) {
      return {
        column: regionColumn,
        value: match[1].toUpperCase()
      };
    }
  }

  return null;
};

export const buildFallbackPlan = (params: {
  query: string;
  schema: DatasetSchema;
  columns: string[];
  history: QueryHistoryItem[];
}): AIChartPlan => {
  const q = params.query.trim();
  const last = params.history.at(-1)?.chartPlan;

  const selectedXAxis =
    pickByKeyword([...params.schema.dimensions, ...params.schema.timeColumns], q) ??
    (q.toLowerCase().includes("by") ? params.schema.dimensions[0] ?? params.schema.timeColumns[0] : undefined) ??
    last?.xAxis ??
    params.schema.dimensions[0] ??
    params.schema.timeColumns[0] ??
    params.columns[0];

  const selectedYAxis =
    pickByKeyword(params.schema.metrics, q) ??
    last?.yAxis ??
    params.schema.metrics[0] ??
    params.columns.find((c) => c !== selectedXAxis) ??
    params.columns[0];

  const filter = inferFilter(q, params.schema);

  const chartType = inferChartType(q, params.schema.timeColumns.includes(selectedXAxis ?? ""));
  const aggregation = inferAggregation(q, selectedYAxis);

  const filterText = filter ? ` with filter ${filter.column}=${String(filter.value)}` : "";
  const xLabel = String(selectedXAxis ?? "x axis").replace(/_/g, " ");
  const yLabel = String(selectedYAxis ?? "metric").replace(/_/g, " ");

  return {
    chartType,
    xAxis: selectedXAxis,
    yAxis: selectedYAxis,
    aggregation,
    filter,
    insight: `Here is a quick summary: we are showing ${aggregation} of ${yLabel} by ${xLabel}${filterText}. Check the highest and lowest bars to find what performs best and what needs improvement. Next, ask: "Show top 5 ${xLabel} by ${yLabel}".`
  };
};
