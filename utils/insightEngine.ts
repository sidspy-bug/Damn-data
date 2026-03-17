import { AggregatedRow, ChartType, SupportedLanguage } from "@/lib/types";

interface Params {
  chartType: ChartType;
  data: AggregatedRow[];
  language: SupportedLanguage;
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value);

const topN = (rows: AggregatedRow[], count = 3) => [...rows].sort((a, b) => b.value - a.value).slice(0, count);

const minRow = (rows: AggregatedRow[]) => [...rows].sort((a, b) => a.value - b.value)[0];

const getTemplates = (language: SupportedLanguage) => {
  switch (language) {
    case "hi":
      return {
        empty: "इनसाइट के लिए पर्याप्त डेटा नहीं मिला।",
        recommendation: "अगला कदम: शीर्ष सेगमेंट पर अधिक बजट/फोकस रखें और सबसे कमजोर सेगमेंट को सुधारें।"
      };
    case "es":
      return {
        empty: "No hay suficientes datos para generar un insight confiable.",
        recommendation: "Siguiente paso: refuerza el segmento superior y mejora el de menor rendimiento."
      };
    case "fr":
      return {
        empty: "Pas assez de données pour générer un insight fiable.",
        recommendation: "Prochaine étape : renforcer le segment performant et améliorer le plus faible."
      };
    default:
      return {
        empty: "Not enough data to produce a reliable insight.",
        recommendation: "Next step: scale the top segment and improve the lowest-performing segment."
      };
  }
};

export const generateDataBackedInsight = ({ chartType, data, language }: Params): string => {
  const t = getTemplates(language);
  if (!data.length) return t.empty;

  const sorted = [...data].sort((a, b) => b.value - a.value);
  const best = sorted[0];
  const worst = minRow(sorted);

  if (!best || !worst) return t.empty;

  if (chartType === "line") {
    const first = data[0];
    const last = data[data.length - 1];
    const change = first?.value ? ((last.value - first.value) / Math.abs(first.value)) * 100 : 0;
    const trend = change >= 0 ? "upward" : "downward";
    return `Trend is ${trend}: ${first.name} (${formatNumber(first.value)}) to ${last.name} (${formatNumber(last.value)}), change ${formatNumber(Math.abs(change))}%. Best point is ${best.name}. ${t.recommendation}`;
  }

  if (chartType === "pie") {
    const total = sorted.reduce((acc, row) => acc + row.value, 0);
    const share = total ? (best.value / total) * 100 : 0;
    return `${best.name} contributes the largest share (${formatNumber(share)}%) while ${worst.name} is smallest. This shows where most business impact is coming from. ${t.recommendation}`;
  }

  if (chartType === "histogram") {
    const densest = sorted[0];
    return `Most observations are in range ${densest.name} (${formatNumber(densest.value)} records), so user behavior is concentrated there. ${t.recommendation}`;
  }

  const leaders = topN(sorted, 3)
    .map((row) => `${row.name} (${formatNumber(row.value)})`)
    .join(", ");

  return `Top performers: ${leaders}. Lowest is ${worst.name} (${formatNumber(worst.value)}). This clearly shows what is driving results and what needs attention. ${t.recommendation}`;
};
