import { AIChartPlan, ChartType, DatasetSchema } from "@/lib/types";

export const chooseChartType = (plan: AIChartPlan, schema: DatasetSchema): ChartType => {
  if (plan.chartType) return plan.chartType;

  const xAxis = plan.xAxis ?? "";
  const yAxis = plan.yAxis ?? "";

  if (schema.timeColumns.includes(xAxis)) return "line";

  const lowQuery = `${xAxis} ${yAxis}`.toLowerCase();
  if (lowQuery.includes("distribution") || lowQuery.includes("hist")) return "histogram";
  if (lowQuery.includes("share") || lowQuery.includes("portion") || lowQuery.includes("percent")) return "pie";

  if (schema.dimensions.includes(xAxis) && schema.metrics.includes(yAxis)) return "bar";

  return "bar";
};

export const normalizePlan = (plan: AIChartPlan, schema: DatasetSchema): AIChartPlan => {
  const xAxis =
    plan.xAxis && [
      ...schema.dimensions,
      ...schema.timeColumns,
      ...schema.metrics
    ].includes(plan.xAxis)
      ? plan.xAxis
      : schema.dimensions[0] ?? schema.timeColumns[0] ?? schema.metrics[0];

  const yAxis =
    plan.yAxis && schema.metrics.includes(plan.yAxis)
      ? plan.yAxis
      : schema.metrics[0] ?? schema.dimensions[0];

  return {
    ...plan,
    xAxis,
    yAxis,
    aggregation: plan.aggregation ?? "sum"
  };
};
