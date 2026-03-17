"use client";

import { useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { AggregatedRow, ChartType } from "@/lib/types";

interface Props {
  chartType: ChartType;
  data: AggregatedRow[];
  title: string;
  loading?: boolean;
  emptyMessage?: string;
  enable3D?: boolean;
  onToggle3D?: () => void;
}

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4"];

const AXIS_TICK_STYLE = { fontSize: 12, fill: "#64748b", fontWeight: 600 as const };

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;

  const point = payload[0];
  return (
    <div className="rounded-lg border border-slate-300 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <p className="font-semibold text-slate-900 dark:text-slate-100">{label}</p>
      <p className="mt-1 font-medium text-blue-600 dark:text-blue-300">
        {point?.name ?? "value"}: <span className="font-bold">{point?.value}</span>
      </p>
    </div>
  );
};

const ThreeDBar = (props: any) => {
  const { fill, x, y, width, height, payload } = props;
  const depth = 6;
  const isNegative = Number(payload?.value ?? 0) < 0;
  const topY = isNegative ? y + height : y;

  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={fill} rx={2} />
      <polygon
        points={`${x},${topY} ${x + depth},${topY - depth} ${x + width + depth},${topY - depth} ${x + width},${topY}`}
        fill="rgba(255,255,255,0.25)"
      />
      <polygon
        points={`${x + width},${y} ${x + width + depth},${y - depth} ${x + width + depth},${y + height - depth} ${x + width},${y + height}`}
        fill="rgba(0,0,0,0.2)"
      />
    </g>
  );
};

export function DynamicChart({ chartType, data, title, loading, emptyMessage, enable3D, onToggle3D }: Props) {
  const chartRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState(false);

  const safeFileName = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "chart";

  const downloadCsv = () => {
    const rows = [["name", "value"], ...data.map((row) => [row.name, String(row.value)])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${safeFileName}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadPng = async () => {
    if (!chartRef.current) return;
    const svg = chartRef.current.querySelector("svg");
    if (!svg) return;

    setExporting(true);
    try {
      const serializer = new XMLSerializer();
      const svgText = serializer.serializeToString(svg);
      const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);

      const img = new Image();
      const pngUrl = await new Promise<string>((resolve, reject) => {
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width || 1200;
          canvas.height = img.height || 800;
          const ctx = canvas.getContext("2d");

          if (!ctx) {
            reject(new Error("Canvas context unavailable."));
            return;
          }

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        };

        img.onerror = () => reject(new Error("Unable to render chart image."));
        img.src = svgUrl;
      });

      URL.revokeObjectURL(svgUrl);

      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = `${safeFileName}.png`;
      link.click();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="ui-panel">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h3>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onToggle3D}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            {enable3D ? "3D On" : "3D Off"}
          </button>
          <button
            onClick={downloadPng}
            disabled={!data.length || exporting}
            className="btn-secondary px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
          >
            {exporting ? "Exporting..." : "Export PNG"}
          </button>
          <button
            onClick={downloadCsv}
            disabled={!data.length}
            className="btn-secondary px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
          >
            Export CSV
          </button>
        </div>
      </div>
      <div ref={chartRef} className="h-[340px] w-full">
        {loading ? (
          <div className="flex h-full animate-pulse items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
            Loading chart...
          </div>
        ) : !data.length ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
            {emptyMessage ?? "Run a query to render chart data."}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "line" ? (
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.35} />
                <XAxis dataKey="name" tick={AXIS_TICK_STYLE} />
                <YAxis tick={AXIS_TICK_STYLE} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#60a5fa", strokeWidth: 1.5 }} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#2563eb", stroke: "#ffffff", strokeWidth: 1.5 }}
                  activeDot={{ r: 7, fill: "#2563eb", stroke: "#ffffff", strokeWidth: 2.5 }}
                />
              </LineChart>
            ) : chartType === "pie" ? (
              <PieChart>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={120}
                  label={({ name, percent }) => `${name} ${(Number(percent) * 100).toFixed(1)}%`}
                  labelLine={{ stroke: "#94a3b8", strokeWidth: 1.2 }}
                >
                  {data.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            ) : (
              <BarChart data={data}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartType === "histogram" ? "#2dd4bf" : "#60a5fa"} />
                    <stop offset="100%" stopColor={chartType === "histogram" ? "#0f766e" : "#2563eb"} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.35} />
                <XAxis dataKey="name" tick={AXIS_TICK_STYLE} interval="preserveStartEnd" minTickGap={24} />
                <YAxis tick={AXIS_TICK_STYLE} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(59,130,246,0.08)" }} />
                <Legend />
                <Bar
                  dataKey="value"
                  fill="url(#barGradient)"
                  shape={enable3D ? <ThreeDBar /> : undefined}
                  radius={enable3D ? 0 : 4}
                  activeBar={{ fill: "#60a5fa", stroke: "#1d4ed8", strokeWidth: 1.5 }}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
