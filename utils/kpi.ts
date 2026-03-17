import { CSVRow, DatasetSchema } from "@/lib/types";
import { normalizeNumber } from "@/utils/csv";

const TOKEN_SPLIT_REGEX = /[^a-z0-9]+/g;

const tokenize = (value: string): string[] =>
  value
    .toLowerCase()
    .trim()
    .split(TOKEN_SPLIT_REGEX)
    .filter(Boolean);

const scoreColumn = (column: string, aliases: string[]): number => {
  const normalized = column.toLowerCase().trim();
  const tokens = tokenize(normalized);

  let score = 0;
  aliases.forEach((alias) => {
    const aliasNorm = alias.toLowerCase();
    const aliasTokens = tokenize(aliasNorm);

    if (normalized === aliasNorm) score += 100;
    if (normalized.startsWith(aliasNorm)) score += 40;
    if (normalized.includes(aliasNorm)) score += 25;

    aliasTokens.forEach((token) => {
      if (tokens.includes(token)) score += 12;
    });
  });

  if (normalized.includes("rate") || normalized.includes("ratio") || normalized.includes("score")) {
    score -= 8;
  }

  return score;
};

const pickBestMetricColumn = (
  columns: string[],
  metricColumns: string[],
  aliases: string[]
): string | undefined => {
  const metricSet = new Set(metricColumns.map((c) => c.toLowerCase().trim()));
  const candidates = columns;

  let best: { name?: string; score: number } = { name: undefined, score: 0 };

  candidates.forEach((column) => {
    const normalized = column.toLowerCase().trim();
    const metricBonus = metricSet.has(normalized) ? 8 : 0;
    const score = scoreColumn(column, aliases) + metricBonus;
    if (score > best.score) {
      best = { name: column, score };
    }
  });

  return best.score > 0 ? best.name : undefined;
};

const sumColumn = (rows: CSVRow[], column?: string): number => {
  if (!column) return 0;
  return rows.reduce((acc, row) => acc + normalizeNumber(row[column]), 0);
};

export const calculateSmartKpis = (rows: CSVRow[], columns: string[], schema: DatasetSchema) => {
  const viewsCol = pickBestMetricColumn(columns, schema.metrics, ["views", "view_count", "impressions"]);
  const likesCol = pickBestMetricColumn(columns, schema.metrics, ["likes", "like_count", "reactions"]);
  const commentsCol = pickBestMetricColumn(columns, schema.metrics, ["comments", "comment_count", "replies"]);
  const sharesCol = pickBestMetricColumn(columns, schema.metrics, ["shares", "share_count", "reposts"]);
  const engagementCol = pickBestMetricColumn(columns, schema.metrics, ["engagement", "engagement_total"]);

  const views = sumColumn(rows, viewsCol);
  const likes = sumColumn(rows, likesCol);
  const comments = sumColumn(rows, commentsCol);

  const engagement = engagementCol
    ? sumColumn(rows, engagementCol)
    : likes || comments || sharesCol
      ? likes + comments + sumColumn(rows, sharesCol)
      : views + likes + comments;

  return {
    views,
    likes,
    comments,
    engagement
  };
};
