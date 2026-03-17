"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup
} from "react-simple-maps";
import type { Feature } from "geojson";
import { CountryDataPoint } from "@/utils/countryData";

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface TooltipState {
  x: number;
  y: number;
  name: string;
  code: string;
  value: number;
  count: number;
}

interface Props {
  data: CountryDataPoint[];
  metricLabel?: string;
  title?: string;
  loading?: boolean;
  darkMode?: boolean;
}

interface MapGeography extends Feature {
  id: string | number;
  rsmKey: string;
  properties: {
    name?: string;
  };
}

// Smooth colour interpolation: blue (#3b82f6) → orange (#f97316)
function lerpColor(t: number): string {
  const r = Math.round(59 + (249 - 59) * t);
  const g = Math.round(130 + (115 - 130) * t);
  const b = Math.round(246 + (22 - 246) * t);
  return `rgb(${r},${g},${b})`;
}

export function CountryMap({
  data,
  metricLabel = "Views",
  title = "Audience by Country",
  loading = false,
  darkMode = false
}: Props) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [center] = useState<[number, number]>([0, 15]);
  const [geoError, setGeoError] = useState(false);

  // Map numericId → data point for O(1) lookup
  const valueMap = useMemo(() => {
    const m = new Map<string, CountryDataPoint>();
    data.forEach((d) => m.set(d.numericId, d));
    return m;
  }, [data]);

  const maxValue = useMemo(
    () => Math.max(...data.map((d) => d.value), 1),
    [data]
  );

  // Use sqrt scale so mid-range countries are still visible
  const getColor = (numericId: string): string => {
    const d = valueMap.get(numericId);
    if (!d) return darkMode ? "#1e293b" : "#e2e8f0";
    const t = Math.sqrt(d.value / maxValue);
    return lerpColor(t);
  };

  // Handle global mouse move so tooltip follows cursor even at map edges
  useEffect(() => {
    const handleMove = (e: MouseEvent) =>
      setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  const top10 = useMemo(() => data.slice(0, 10), [data]);

  const bgClass = darkMode
    ? "bg-slate-900 border-slate-700"
    : "bg-white border-slate-200";
  const mapBg = darkMode ? "#0f172a" : "#f1f5f9";

  if (loading) {
    return (
      <div className={`ui-panel ${bgClass}`}>
        <div className="flex h-64 items-center justify-center text-slate-400">
          <span className="animate-pulse text-sm">Loading map…</span>
        </div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className={`ui-panel ${bgClass}`}>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {title}
        </h2>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          No country / region column detected in your dataset. Make sure your
          CSV has a column named <strong>region</strong>,{" "}
          <strong>country</strong>, or <strong>country_code</strong> with
          ISO&nbsp;2-letter codes (e.g.&nbsp;US, IN, PK).
        </p>
      </div>
    );
  }

  return (
    <div className={`ui-panel space-y-4 ${bgClass}`}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            🌍 {title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Colour intensity = {metricLabel.toLowerCase()} volume · Scroll to
            zoom · Drag to pan · Hover for details
          </p>
        </div>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
          {data.length} countries
        </span>
      </div>

      {/* Choropleth Map */}
      <div
        className="relative overflow-hidden rounded-xl border"
        style={{
          borderColor: darkMode ? "#334155" : "#cbd5e1",
          background: mapBg
        }}
      >
        {geoError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-100/80 dark:bg-slate-900/80 z-10 text-sm text-red-500">
            Could not load map topology. Check your internet connection.
          </div>
        )}

        <ComposableMap
          projectionConfig={{ scale: 140, center: [0, 10] }}
          viewBox="0 0 800 400"
          style={{ width: "100%", height: "auto", display: "block" }}
        >
          <ZoomableGroup
            zoom={zoom}
            center={center}
            maxZoom={8}
            onMoveEnd={({ zoom: nextZoom }: { coordinates: [number, number]; zoom: number }) => setZoom(nextZoom)}
          >
            <Geographies
              geography={GEO_URL}
              onError={() => setGeoError(true)}
            >
              {({ geographies }: { geographies: MapGeography[] }) =>
                geographies.map((geo: MapGeography) => {
                  // world-atlas stores numeric IDs without leading zeros
                  const paddedId = String(geo.id).padStart(3, "0");
                  const dp = valueMap.get(paddedId);
                  const fill = getColor(paddedId);

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={fill}
                      stroke={darkMode ? "#334155" : "#94a3b8"}
                      strokeWidth={0.4}
                      style={{
                        default: { outline: "none" },
                        hover: {
                          outline: "none",
                          filter: dp
                            ? "brightness(1.25) saturate(1.4)"
                            : "brightness(1.1)",
                          cursor: dp ? "pointer" : "default"
                        },
                        pressed: { outline: "none" }
                      }}
                      onMouseEnter={() => {
                        if (dp) {
                          setTooltip({
                            x: mousePos.x,
                            y: mousePos.y,
                            name: geo.properties.name ?? dp.code,
                            code: dp.code,
                            value: dp.value,
                            count: dp.count
                          });
                        }
                      }}
                      onMouseLeave={() => setTooltip(null)}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        {/* Zoom controls */}
        <div className="absolute bottom-3 right-3 flex flex-col gap-1">
          {[
            { label: "+", delta: 0.6 },
            { label: "−", delta: -0.6 }
          ].map(({ label, delta }) => (
            <button
              key={label}
              onClick={() =>
                setZoom((z) => Math.max(1, Math.min(8, z + delta)))
              }
              className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white/90 text-sm font-bold text-slate-700 shadow hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {label}
            </button>
          ))}
          {zoom > 1 && (
            <button
              onClick={() => setZoom(1)}
              title="Reset zoom"
              className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white/90 text-xs text-slate-500 shadow hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800/90 dark:text-slate-400 dark:hover:bg-slate-700"
            >
              ↺
            </button>
          )}
        </div>
      </div>

      {/* Colour legend */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-500 dark:text-slate-400">Low</span>
        <div
          className="h-3 flex-1 rounded-full"
          style={{
            background:
              "linear-gradient(to right, rgb(59,130,246), rgb(139,92,246), rgb(249,115,22))"
          }}
        />
        <span className="text-xs text-slate-500 dark:text-slate-400">High</span>
        <span className="ml-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          {metricLabel}
        </span>
      </div>

      {/* Top Countries */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
          Top countries by {metricLabel.toLowerCase()}
        </h3>
        <div className="space-y-2">
          {top10.map((d, i) => (
            <div key={d.code} className="flex items-center gap-2">
              {/* Rank */}
              <span className="w-5 text-right text-xs font-bold text-slate-400">
                {i + 1}
              </span>
              {/* Flag emoji via Unicode regional indicator */}
              <span className="text-base leading-none">
                {d.code
                  .toUpperCase()
                  .split("")
                  .map((c) => String.fromCodePoint(0x1f1e6 - 65 + c.charCodeAt(0)))
                  .join("")}
              </span>
              {/* Country code */}
              <span className="w-8 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
                {d.code}
              </span>
              {/* Bar */}
              <div className="relative flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-4 rounded-full transition-all duration-700"
                  style={{
                    width: `${(d.value / maxValue) * 100}%`,
                    background: lerpColor(Math.sqrt(d.value / maxValue))
                  }}
                />
              </div>
              {/* Value */}
              <span className="w-24 text-right text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                {d.value.toLocaleString()}
              </span>
              {/* Row count */}
              <span className="hidden w-16 text-right text-xs text-slate-400 sm:block">
                {d.count.toLocaleString()} rows
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Fixed tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none fixed z-50 rounded-xl border border-slate-700 bg-slate-900/95 px-3 py-2.5 text-white shadow-2xl backdrop-blur-sm"
          style={{
            left: Math.min(mousePos.x + 14, window.innerWidth - 200),
            top: Math.max(mousePos.y - 60, 8)
          }}
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">
              {tooltip.code
                .toUpperCase()
                .split("")
                .map((c) =>
                  String.fromCodePoint(0x1f1e6 - 65 + c.charCodeAt(0))
                )
                .join("")}
            </span>
            <span className="font-semibold">{tooltip.name}</span>
          </div>
          <div className="mt-1 text-slate-300 text-xs">
            {metricLabel}:{" "}
            <span className="font-bold text-orange-400">
              {tooltip.value.toLocaleString()}
            </span>
          </div>
          <div className="text-slate-400 text-xs">
            {tooltip.count.toLocaleString()} records
          </div>
        </div>
      )}
    </div>
  );
}
