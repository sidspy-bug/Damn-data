"use client";

import { useMemo } from "react";

export function TopNav() {
  const timeLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        month: "short",
        day: "2-digit"
      }).format(new Date()),
    []
  );

  const tabs = ["Overview", "Performance", "AI Insights", "Exports"];

  return (
    <div className="sticky top-3 z-20 mb-5 rounded-2xl border border-slate-200/80 bg-white/85 px-4 py-3 shadow-card backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/80">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Live Business Dashboard</p>
        </div>
        <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
          {tabs.map((tab, idx) => (
            <button
              key={tab}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                idx === 0
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          Updated: {timeLabel}
        </div>
      </div>
    </div>
  );
}
