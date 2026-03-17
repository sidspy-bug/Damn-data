"use client";

import { useMemo, useRef, useState } from "react";
import axios from "axios";
import { AIChartPlan, AggregatedRow, CSVRow, DatasetSchema, QueryHistoryItem, SupportedLanguage } from "@/lib/types";
import { parseCSVFile, detectSchema, getColumnNames } from "@/utils/csv";
import { aggregateForChart, applyOptionalFilter, makeHistogram } from "@/utils/aggregate";
import { chooseChartType, normalizePlan } from "@/utils/chart";
import { generateDataBackedInsight } from "@/utils/insightEngine";
import { calculateSmartKpis } from "@/utils/kpi";
import { buildFallbackPlan } from "@/lib/fallbackPlanner";
import { detectLanguage } from "@/utils/translation";

export function useDashboard() {
  const [dataset, setDataset] = useState<CSVRow[]>([]);
  const [schema, setSchema] = useState<DatasetSchema>({ metrics: [], dimensions: [], timeColumns: [] });
  const [columns, setColumns] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [plan, setPlan] = useState<AIChartPlan | null>(null);
  const [chartData, setChartData] = useState<AggregatedRow[]>([]);
  const [resolvedChartType, setResolvedChartType] = useState<"bar" | "line" | "pie" | "histogram">("bar");
  const [insight, setInsight] = useState("");
  const [history, setHistory] = useState<QueryHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultCacheRef = useRef<
    Record<
      string,
      {
        plan: AIChartPlan;
        chartData: AggregatedRow[];
        chartType: "bar" | "line" | "pie" | "histogram";
        insight: string;
      }
    >
  >({});

  const totals = useMemo(() => {
    return calculateSmartKpis(dataset, columns, schema);
  }, [columns, dataset, schema]);

  const chartType = resolvedChartType;

  const uploadCSV = async (file: File) => {
    setFileLoading(true);
    setError(null);
    try {
      const parsed = await parseCSVFile(file);
      const inferredSchema = detectSchema(parsed);
      setDataset(parsed);
      setSchema(inferredSchema);
      setColumns(getColumnNames(parsed));
      setPlan(null);
      setChartData([]);
      setResolvedChartType("bar");
      setInsight("Dataset loaded. Ask your first question.");
      setHistory([]);
      resultCacheRef.current = {};
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse CSV");
    } finally {
      setFileLoading(false);
    }
  };

  const runQuery = async (
    overrideQuery?: string,
    targetLanguage?: SupportedLanguage,
    options?: { appendHistory?: boolean }
  ) => {
    const currentQuery = (overrideQuery ?? query).trim();
    if (!currentQuery || !dataset.length) return;

    const hasUsableColumns = columns.length > 0 && (schema.metrics.length > 0 || schema.dimensions.length > 0 || schema.timeColumns.length > 0);
    if (!hasUsableColumns) {
      setError("Dataset schema is invalid. Please upload a clean CSV table with a proper header row.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const detectedLanguage = detectLanguage(currentQuery);
      const requestLanguage = targetLanguage ?? language;
      const useFastLocalMode = dataset.length > 200000;

      const applyResolvedPlan = (rawPlan: AIChartPlan, includeSourceNote?: string) => {
        const nextPlan = normalizePlan(rawPlan, schema);
        const filteredRows = applyOptionalFilter(dataset, nextPlan);
        const nextChartType = chooseChartType(nextPlan, schema);
        const derivedChartData =
          nextChartType === "histogram"
            ? makeHistogram(filteredRows, nextPlan.yAxis ?? nextPlan.xAxis ?? "")
            : aggregateForChart(filteredRows, nextPlan);

        const reliableInsight = generateDataBackedInsight({
          chartType: nextChartType,
          data: derivedChartData,
          language: requestLanguage
        });

        const finalInsight = includeSourceNote
          ? `${reliableInsight} (${includeSourceNote})`
          : reliableInsight || nextPlan.insight || "No insight generated.";

        setPlan(nextPlan);
        setChartData(derivedChartData);
        setResolvedChartType(nextChartType);
        setInsight(finalInsight);

        if (options?.appendHistory !== false) {
          setHistory((prev) => [...prev, { query: currentQuery, chartPlan: nextPlan }]);
        }
        setQuery(currentQuery);

        return {
          plan: nextPlan,
          chartData: derivedChartData,
          chartType: nextChartType,
          insight: finalInsight
        };
      };

      const cacheKey = JSON.stringify({
        q: currentQuery.toLowerCase().trim(),
        lang: requestLanguage,
        metrics: schema.metrics,
        dimensions: schema.dimensions,
        time: schema.timeColumns,
        rows: dataset.length
      });

      const cached = resultCacheRef.current[cacheKey];
      if (cached) {
        setPlan(cached.plan);
        setChartData(cached.chartData);
        setResolvedChartType(cached.chartType);
        setInsight(cached.insight);
        if (options?.appendHistory !== false) {
          setHistory((prev) => [...prev, { query: currentQuery, chartPlan: cached.plan }]);
        }
        setQuery(currentQuery);
        setLoading(false);
        return;
      }

      if (useFastLocalMode) {
        const localPlan = buildFallbackPlan({
          query: currentQuery,
          schema,
          columns,
          history
        });

        const resolved = applyResolvedPlan(localPlan, "Fast local mode for large dataset");
        resultCacheRef.current[cacheKey] = resolved;
        setLoading(false);
        return;
      }

      const response = await axios.post<AIChartPlan>("/api/query", {
        query: currentQuery,
        language: requestLanguage,
        detectedLanguage,
        schema,
        columns,
        history
      }, {
        timeout: 15000
      });

      const resolved = applyResolvedPlan(response.data);
      resultCacheRef.current[cacheKey] = resolved;
    } catch (err) {
      const requestLanguage = targetLanguage ?? language;
      const localPlan = buildFallbackPlan({
        query: currentQuery,
        schema,
        columns,
        history
      });

      const includeSourceNote = axios.isAxiosError(err)
        ? err.code === "ECONNABORTED"
          ? "AI timeout, switched to fast local mode"
          : "AI unavailable, switched to fast local mode"
        : "Switched to fast local mode";

      const nextPlan = normalizePlan(localPlan, schema);
      const filteredRows = applyOptionalFilter(dataset, nextPlan);
      const nextChartType = chooseChartType(nextPlan, schema);
      const derivedChartData =
        nextChartType === "histogram"
          ? makeHistogram(filteredRows, nextPlan.yAxis ?? nextPlan.xAxis ?? "")
          : aggregateForChart(filteredRows, nextPlan);

      const reliableInsight = generateDataBackedInsight({
        chartType: nextChartType,
        data: derivedChartData,
        language: requestLanguage
      });

      setPlan(nextPlan);
      setChartData(derivedChartData);
      setResolvedChartType(nextChartType);
      setInsight(`${reliableInsight} (${includeSourceNote})`);
      if (options?.appendHistory !== false) {
        setHistory((prev) => [...prev, { query: currentQuery, chartPlan: nextPlan }]);
      }
      setQuery(currentQuery);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const changeLanguage = async (nextLanguage: SupportedLanguage) => {
    setLanguage(nextLanguage);

    if (!dataset.length) return;

    const latestQuery = history.at(-1)?.query ?? query;
    if (!latestQuery?.trim()) return;

    await runQuery(latestQuery, nextLanguage, { appendHistory: false });
  };

  return {
    dataset,
    schema,
    columns,
    query,
    setQuery,
    language,
    setLanguage: changeLanguage,
    insight,
    loading,
    fileLoading,
    error,
    totals,
    chartData,
    chartType,
    history,
    runQuery,
    uploadCSV
  };
}
