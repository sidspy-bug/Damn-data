import Papa from "papaparse";
import { CSVRow, DatasetSchema } from "@/lib/types";

const DATE_PATTERNS = [
  /^\d{4}-\d{2}-\d{2}/,
  /^\d{1,2}\/\d{1,2}\/\d{2,4}$/,
  /^\d{1,2}-\d{1,2}-\d{2,4}$/,
  /^\d{4}\/\d{1,2}\/\d{1,2}$/
];

const toNumber = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const cleaned = value.replace(/,/g, "").trim();
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const isDateLike = (value: unknown): boolean => {
  if (typeof value !== "string") return false;
  const text = value.trim();
  if (!text) return false;
  if (DATE_PATTERNS.some((pattern) => pattern.test(text))) return true;
  const time = Date.parse(text);
  return Number.isFinite(time);
};

const decodeHtmlEntities = (input: string): string => {
  return input
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
};

const extractCSVText = (raw: string): string => {
  let text = raw.replace(/\u0000/g, "");

  const preMatch = text.match(/<pre[^>]*>([\s\S]*?)<\/pre>/i);
  if (preMatch?.[1]) {
    text = decodeHtmlEntities(preMatch[1]);
  }

  const headerIndex = text.search(/[A-Za-z_][A-Za-z0-9_]*(,[A-Za-z_][A-Za-z0-9_]*){3,}/);
  if (headerIndex > 0) {
    text = text.slice(headerIndex);
  }

  if (!text.includes("\n")) {
    text = text.replace(/(True|False)\s+(?=\d{4}-\d{2}-\d{2})/g, "$1\n");
    text = text.replace(/([A-Za-z_][A-Za-z0-9_]*)\s+(?=\d{4}-\d{2}-\d{2})/, "$1\n");
  }

  return text.trim();
};

export const parseCSVFile = (file: File): Promise<CSVRow[]> => {
  const delimiters = [",", ";", "\t", "|"];

  const parseWithDelimiter = (source: string, delimiter?: string): Promise<CSVRow[]> => {
    return new Promise((resolve, reject) => {
      Papa.parse<CSVRow>(source, {
        header: true,
        delimiter,
        skipEmptyLines: "greedy",
        dynamicTyping: false,
        transformHeader: (header) => header.trim(),
        complete: (result) => {
          const rows = result.data.filter((row) =>
            Object.values(row).some((value) => String(value ?? "").trim() !== "")
          );

          const columns = Object.keys(rows[0] ?? {});

          const fatalError = result.errors.find(
            (error) => error.code !== "TooManyFields" && error.code !== "TooFewFields"
          );

          const mismatchCount = result.errors.filter(
            (error) => error.code === "TooManyFields" || error.code === "TooFewFields"
          ).length;

          const hasParsedExtra = columns.includes("__parsed_extra");
          const mismatchRatio = rows.length ? mismatchCount / rows.length : 0;
          const likelyMalformed = hasParsedExtra && columns.length <= 2 && mismatchRatio > 0.2;

          if (fatalError && rows.length === 0) {
            reject(new Error(fatalError.message));
            return;
          }

          if (likelyMalformed) {
            reject(new Error("Uploaded file does not look like a valid CSV table."));
            return;
          }

          resolve(rows);
        },
        error: (error: Error) => reject(error)
      });
    });
  };

  return (async () => {
    const rawText = await file.text();
    const csvText = extractCSVText(rawText);

    if (!csvText || !csvText.includes(",")) {
      throw new Error("Invalid CSV file. Please upload a properly formatted CSV table.");
    }

    let lastError: Error | null = null;

    for (const delimiter of delimiters) {
      try {
        const rows = await parseWithDelimiter(csvText, delimiter);
        if (rows.length > 0 && Object.keys(rows[0] ?? {}).length > 1) return rows;
        if (rows.length > 0) return rows;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error("Failed to parse CSV.");
      }
    }

    try {
      return await parseWithDelimiter(csvText);
    } catch {
      throw lastError ?? new Error("Invalid CSV file. Please upload a properly formatted CSV table.");
    }
  })();
};

export const detectSchema = (rows: CSVRow[]): DatasetSchema => {
  if (!rows.length) return { metrics: [], dimensions: [], timeColumns: [] };

  const columns = Object.keys(rows[0]);
  const metrics: string[] = [];
  const dimensions: string[] = [];
  const timeColumns: string[] = [];

  columns.forEach((column) => {
    const sampleValues = rows
      .map((row) => row[column])
      .filter((v) => v !== null && v !== undefined && String(v).trim() !== "")
      .slice(0, 50);

    if (!sampleValues.length) {
      dimensions.push(column);
      return;
    }

    const numericCount = sampleValues.filter((v) => toNumber(v) !== null).length;
    const dateCount = sampleValues.filter((v) => isDateLike(v)).length;

    const numericRatio = numericCount / sampleValues.length;
    const dateRatio = dateCount / sampleValues.length;

    if (dateRatio >= 0.6) {
      timeColumns.push(column);
    } else if (numericRatio >= 0.7) {
      metrics.push(column);
    } else {
      dimensions.push(column);
    }
  });

  return { metrics, dimensions, timeColumns };
};

export const getColumnNames = (rows: CSVRow[]): string[] => {
  if (!rows.length) return [];
  return Object.keys(rows[0]);
};

export const normalizeNumber = (value: unknown): number => {
  const parsed = toNumber(value);
  return parsed ?? 0;
};
