"use client";

interface Props {
  onDismiss: () => void;
}

const steps = [
  { title: "1. Upload", text: "Upload your CSV data file." },
  { title: "2. Ask", text: "Ask a business question in natural language." },
  { title: "3. Explore", text: "Review chart, KPI and AI insights instantly." }
];

export function OnboardingCoach({ onDismiss }: Props) {
  return (
    <div className="ui-panel mb-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">🚀 Quick Start</h3>
        <button
          onClick={onDismiss}
          className="btn-secondary px-2 py-1 text-xs"
        >
          Hide
        </button>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        {steps.map((step) => (
          <div key={step.title} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-300">{step.title}</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{step.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
