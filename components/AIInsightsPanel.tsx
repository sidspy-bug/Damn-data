"use client";

import { useMemo, useState } from "react";
import { AggregatedRow, SupportedLanguage } from "@/lib/types";

interface Props {
  insight: string;
  title?: string;
  emptyText?: string;
  language?: SupportedLanguage;
  chartData?: AggregatedRow[];
}

const VOICE_LANG_MAP: Record<SupportedLanguage, string> = {
  en: "en-US",
  hi: "hi-IN",
  es: "es-ES",
  fr: "fr-FR"
};

export function AIInsightsPanel({ insight, title, emptyText, language = "en", chartData = [] }: Props) {
  const [speaking, setSpeaking] = useState(false);
  const [showActionPlan, setShowActionPlan] = useState(false);

  const displayInsight = useMemo(() => {
    const raw = insight || emptyText || "Upload a CSV and run a query to see insights.";
    return raw
      .replace(/_/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }, [emptyText, insight]);

  const actionPlan = useMemo(() => {
    const rows = [...chartData];
    const hasData = rows.length > 0;

    const t = (() => {
      if (language === "hi") {
        return {
          title: "प्रॉफिट एक्शन प्लान",
          key: "मुख्य इनसाइट",
          points: "क्या करें",
          close: "बंद करें"
        };
      }
      if (language === "es") {
        return {
          title: "Plan de acción de beneficio",
          key: "Insight clave",
          points: "Qué hacer ahora",
          close: "Cerrar"
        };
      }
      if (language === "fr") {
        return {
          title: "Plan d'action profit",
          key: "Insight clé",
          points: "Actions à lancer",
          close: "Fermer"
        };
      }
      return {
        title: "Profit Action Plan",
        key: "Key Insight",
        points: "What to do next",
        close: "Close"
      };
    })();

    if (!hasData) {
      return {
        ...t,
        headline: displayInsight,
        items: [
          "Identify one customer segment with highest value and focus budget there.",
          "Cut spend on low-return activities for 2 weeks and compare results.",
          "Run one focused campaign and monitor conversion impact daily."
        ]
      };
    }

    const sorted = rows.sort((a, b) => b.value - a.value);
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];
    const total = sorted.reduce((acc, row) => acc + row.value, 0);
    const bestShare = total ? Math.max(0, (best.value / total) * 100) : 0;
    const hasNegative = sorted.some((row) => row.value < 0);

    const items = [
      `Double down on ${best.name}: it contributes the strongest outcome (${bestShare.toFixed(1)}% share).`,
      `Fix ${worst.name}: set a short 7-day recovery plan and track daily KPI movement.`,
      "Shift 10-20% budget from weak channels to top-performing segments and compare ROI weekly.",
      "Create one offer/pricing experiment for low-performing segment to reduce loss quickly."
    ];

    if (hasNegative) {
      items.push("Some values are negative: pause the weakest segment and run root-cause analysis immediately.");
    }

    return {
      ...t,
      headline: displayInsight,
      items
    };
  }, [chartData, displayInsight, language]);

  const handleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(displayInsight);
    const targetLang = VOICE_LANG_MAP[language] ?? "en-US";
    const voices = window.speechSynthesis.getVoices();
    const matchingVoice =
      voices.find((voice) => voice.lang.toLowerCase().startsWith(targetLang.toLowerCase().split("-")[0])) ??
      voices.find((voice) => voice.lang.toLowerCase().startsWith("en"));

    utterance.lang = targetLang;
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  return (
    <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-50 to-indigo-50 p-5 shadow-card dark:border-violet-900 dark:from-violet-950/40 dark:to-indigo-950/30">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">
          🤖 {title ?? "AI Insight"}
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowActionPlan(true)}
            className="btn-secondary px-3 py-1.5 text-xs"
            title="Open action plan"
          >
            📌 Action Plan
          </button>
          <button
            onClick={handleSpeak}
            className="btn-secondary px-3 py-1.5 text-xs"
            title={speaking ? "Stop voice insight" : "Play voice insight"}
          >
            {speaking ? "Stop Voice" : "Voice Insight"}
          </button>
        </div>
      </div>
      <p className="mt-2 text-sm leading-6 text-violet-900 dark:text-violet-100">
        {displayInsight}
      </p>

      {showActionPlan ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">💼 {actionPlan.title}</h4>
              <button
                onClick={() => setShowActionPlan(false)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                {actionPlan.close}
              </button>
            </div>

            <div className="mt-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{actionPlan.key}</p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{actionPlan.headline}</p>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{actionPlan.points}</p>
              <ul className="mt-2 space-y-2">
                {actionPlan.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                    <span className="mt-1 text-emerald-500">✔</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
