export type SupportedLanguage = "en" | "hi" | "es" | "fr";

export type ColumnType = "metric" | "dimension" | "time";

export interface ColumnInfo {
  name: string;
  type: ColumnType;
}

export interface DatasetSchema {
  metrics: string[];
  dimensions: string[];
  timeColumns: string[];
}

export type ChartType = "bar" | "line" | "pie" | "histogram";

export interface AIChartPlan {
  chartType?: ChartType;
  xAxis?: string;
  yAxis?: string;
  aggregation?: "sum" | "avg" | "count";
  insight?: string;
  filter?: {
    column: string;
    value: string | number;
  } | null;
}

export interface QueryHistoryItem {
  query: string;
  chartPlan: AIChartPlan;
}

export type CSVRow = Record<string, string | number | null | undefined>;

export interface AggregatedRow {
  name: string;
  value: number;
}
