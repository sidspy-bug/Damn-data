import { AggregatedRow, AIChartPlan, CSVRow } from "@/lib/types";
import { normalizeNumber } from "@/utils/csv";

const asText = (value: unknown): string => {
  if (value === null || value === undefined) return "Unknown";
  const text = String(value).trim();
  return text || "Unknown";
};

export const applyOptionalFilter = (rows: CSVRow[], plan: AIChartPlan): CSVRow[] => {
  const filter = plan.filter;
  if (!filter?.column) return rows;

  const filterValue = String(filter.value).toLowerCase().trim();
  if (!filterValue) return rows;

  return rows.filter((row) => {
    const value = row[filter.column];
    return String(value ?? "").toLowerCase().trim() === filterValue;
  });
};

export const aggregateForChart = (rows: CSVRow[], plan: AIChartPlan): AggregatedRow[] => {
  const xAxis = plan.xAxis;
  const yAxis = plan.yAxis;
  const aggregation = plan.aggregation ?? "sum";

  if (!rows.length || !xAxis) return [];

  const grouped = new Map<string, { sum: number; count: number }>();

  rows.forEach((row) => {
    const key = asText(row[xAxis]);
    const current = grouped.get(key) ?? { sum: 0, count: 0 };

    if (aggregation === "count") {
      current.sum += 1;
      current.count += 1;
    } else {
      const numericValue = normalizeNumber(yAxis ? row[yAxis] : 0);
      current.sum += numericValue;
      current.count += numericValue === 0 ? 0 : 1;
    }

    grouped.set(key, current);
  });

  const output: AggregatedRow[] = [];
  grouped.forEach((value, key) => {
    const computedValue =
      aggregation === "avg"
        ? value.count
          ? value.sum / value.count
          : 0
        : value.sum;

    output.push({ name: key, value: Number(computedValue.toFixed(2)) });
  });

  return output.sort((a, b) => b.value - a.value).slice(0, 30);
};

export const makeHistogram = (rows: CSVRow[], column: string, binCount = 10): AggregatedRow[] => {
  const values = rows
    .map((row) => normalizeNumber(row[column]))
    .filter((v) => Number.isFinite(v));

  if (!values.length) return [];

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;
  const safeRange = range === 0 ? 1 : range;
  const bucketSize = safeRange / binCount;

  const buckets = Array.from({ length: binCount }, (_, index) => ({
    min: min + index * bucketSize,
    max: min + (index + 1) * bucketSize,
    count: 0
  }));

  values.forEach((value) => {
    const rawIndex = Math.floor((value - min) / bucketSize);
    const index = Math.min(binCount - 1, Math.max(0, rawIndex));
    buckets[index].count += 1;
  });

  return buckets.map((bucket) => ({
    name: `${bucket.min.toFixed(0)}-${bucket.max.toFixed(0)}`,
    value: bucket.count
  }));
};
