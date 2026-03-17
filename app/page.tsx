"use client";

import { useEffect, useMemo, useState } from "react";
import { AIInsightsPanel } from "@/components/AIInsightsPanel";
import { BrightnessControl } from "@/components/BrightnessControl";
import { CountryMap } from "@/components/CountryMap";
import { DatasetUploader } from "@/components/DatasetUploader";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { KPICards } from "@/components/KPICards";
import { LanguageSelector } from "@/components/LanguageSelector";
import { OnboardingCoach } from "@/components/OnboardingCoach";
import { QueryBar } from "@/components/QueryBar";
import { QueryHistory } from "@/components/QueryHistory";
import { QuickActions } from "@/components/QuickActions";
import { SchemaColumnList } from "@/components/SchemaColumnList";
import { SuggestedQueries } from "@/components/SuggestedQueries";
import { TopNav } from "@/components/TopNav";
import { UserHelpPanel } from "@/components/UserHelpPanel";
import { DynamicChart } from "@/charts/DynamicChart";
import { useDashboard } from "@/hooks/useDashboard";
import { buildCountryData, detectCountryColumn, getCountryMetricLabel } from "@/utils/countryData";
import { getUIText } from "@/utils/uiText";

export default function HomePage() {
  const [brightness, setBrightness] = useState(100);
  const [darkMode, setDarkMode] = useState(false);
  const [enable3D, setEnable3D] = useState(true);
  const [showCoach, setShowCoach] = useState(true);
  const [showExtras, setShowExtras] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("theme");
    if (saved === "dark") {
      setDarkMode(true);
      return;
    }
    if (saved === "light") {
      setDarkMode(false);
      return;
    }

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDarkMode(prefersDark);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--app-brightness", `${brightness}%`);
  }, [brightness]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    document.documentElement.style.colorScheme = darkMode ? "dark" : "light";
    window.localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const hidden = window.localStorage.getItem("hideCoach");
    if (hidden === "1") {
      setShowCoach(false);
    }
  }, []);

  const {
    dataset,
    schema,
    query,
    setQuery,
    language,
    setLanguage,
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
  } = useDashboard();

  const ui = getUIText(language);
  const countryColumn = useMemo(() => detectCountryColumn(dataset, schema), [dataset, schema]);
  const countryData = useMemo(() => {
    if (!countryColumn) return [];
    return buildCountryData(dataset, schema, countryColumn);
  }, [countryColumn, dataset, schema]);
  const countryMetricLabel = useMemo(() => getCountryMetricLabel(schema), [schema]);

  const scrollToCountryMap = () => {
    document.getElementById("country-map-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-3 py-5 sm:px-4 sm:py-8 md:px-8">
      <TopNav />

      <div className="ui-panel mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            BI Suite
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{ui.appTitle}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {ui.appSubtitle}
          </p>
        </div>
        <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3">
          <DarkModeToggle
            enabled={darkMode}
            onToggle={() => setDarkMode((prev) => !prev)}
            darkLabel={ui.darkMode}
            lightLabel={ui.lightMode}
          />
          <BrightnessControl value={brightness} onChange={setBrightness} label={ui.brightness} />
          <LanguageSelector value={language} onChange={setLanguage} label={ui.language} />
          <DatasetUploader
            loading={fileLoading}
            onFileSelected={uploadCSV}
            uploadLabel={ui.uploadCsv}
            parsingLabel={ui.parsing}
          />
        </div>
      </div>

      <QueryBar
        value={query}
        onChange={setQuery}
        onSubmit={() => runQuery()}
        loading={loading}
        placeholder={ui.askPlaceholder}
        runLabel={ui.runQuery}
        thinkingLabel={ui.thinking}
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          {ui.datasetRows}: <span className="font-semibold">{dataset.length}</span>
        </span>
        <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          {ui.detectedColumns}: <span className="font-semibold">{schema.metrics.length + schema.dimensions.length + schema.timeColumns.length}</span>
        </span>
        <button
          onClick={() => setShowExtras((prev) => !prev)}
          className="btn-chip"
        >
          {showExtras ? "Hide extra widgets" : "Show extra widgets"}
        </button>
        <button
          onClick={scrollToCountryMap}
          className="btn-chip"
          disabled={!countryData.length}
        >
          {countryData.length ? "Open country map" : "No country map available"}
        </button>
      </div>

      {error ? (
        <div className="mt-4 rounded-xl border border-red-300 bg-red-50/90 p-3 text-sm text-red-700 shadow-sm dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <section className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <DynamicChart
            chartType={chartType}
            data={chartData}
            title={dataset.length ? `${ui.chartTitlePrefix} (${chartType})` : ui.uploadPrompt}
            loading={loading}
            emptyMessage={ui.noChartData}
            enable3D={enable3D}
            onToggle3D={() => setEnable3D((prev) => !prev)}
          />

          <KPICards
            totals={totals}
            labels={{
              views: ui.totalViews,
              likes: ui.totalLikes,
              comments: ui.totalComments,
              engagement: ui.totalEngagement
            }}
          />

          <section id="country-map-section" className="scroll-mt-24">
            <CountryMap
              data={countryData}
              metricLabel={countryMetricLabel}
              title={countryColumn ? `${countryMetricLabel} by country` : "Audience by country"}
              loading={fileLoading}
              darkMode={darkMode}
            />
          </section>

          <div className="ui-panel">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{ui.schemaTitle}</h3>
            <div className="mt-4 grid gap-3 text-sm md:grid-cols-3">
              <div>
                <p className="font-medium text-slate-500">{ui.metrics}</p>
                <SchemaColumnList columns={schema.metrics} language={language} />
              </div>
              <div>
                <p className="font-medium text-slate-500">{ui.dimensions}</p>
                <SchemaColumnList columns={schema.dimensions} language={language} />
              </div>
              <div>
                <p className="font-medium text-slate-500">{ui.timeColumns}</p>
                <SchemaColumnList columns={schema.timeColumns} language={language} />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <AIInsightsPanel
            insight={insight}
            title={ui.aiInsight}
            emptyText={ui.uploadPrompt}
            language={language}
            chartData={chartData}
          />

          <QuickActions
            title="Quick actions"
            subtitle="Tap one and run instantly"
            items={ui.suggestions}
            onRun={(queryText) => {
              setQuery(queryText);
              runQuery(queryText);
            }}
          />

          <QueryHistory
            items={history}
            title={ui.queryHistory}
            onRun={(queryText) => {
              setQuery(queryText);
              runQuery(queryText);
            }}
          />
          <SuggestedQueries
            items={ui.suggestions}
            title={ui.suggestedQueries}
            onPick={(item) => {
              setQuery(item);
              runQuery(item);
            }}
          />

          {showExtras ? (
            <>
              {showCoach ? (
                <OnboardingCoach
                  onDismiss={() => {
                    setShowCoach(false);
                    window.localStorage.setItem("hideCoach", "1");
                  }}
                />
              ) : null}
              <UserHelpPanel language={language} />
            </>
          ) : null}
        </div>
      </section>
    </main>
  );
}
