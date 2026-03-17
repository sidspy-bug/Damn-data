interface Props {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
  placeholder?: string;
  runLabel?: string;
  thinkingLabel?: string;
}

export function QueryBar({ value, onChange, onSubmit, loading, placeholder, runLabel, thinkingLabel }: Props) {
  return (
    <div className="ui-panel relative overflow-hidden p-3 sm:p-4">
      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-blue-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-violet-400/20 blur-2xl" />

      <div className="relative space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Ask AI Assistant</p>
          <div className="flex items-center gap-1">
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-300">Tip</span>
            <p className="text-[11px] text-slate-400">Shift+Enter for new line</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300/80 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-950/70">
          <div className="relative w-full">
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder ?? "Ask: Show views by category"}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSubmit();
                }
              }}
              rows={2}
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-blue-500 transition placeholder:text-slate-400 focus:ring-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {value ? (
              <button
                onClick={() => onChange("")}
                className="absolute right-2 top-2 rounded-md px-2 py-1 text-xs text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                title="Clear query"
              >
                Clear
              </button>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {["Views by category", "Top region", "Sentiment trend"].map((hint) => (
                <button
                  key={hint}
                  onClick={() => onChange(hint)}
                  className="btn-chip text-[11px]"
                >
                  {hint}
                </button>
              ))}
            </div>

            <button
              onClick={onSubmit}
              disabled={loading}
              className="btn-primary w-full px-4 py-2 text-sm sm:w-auto"
            >
              {loading ? (thinkingLabel ?? "Thinking...") : `✨ ${runLabel ?? "Run Query"}`}
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Example: Compare engagement by region for the last quarter.
        </p>
      </div>
    </div>
  );
}
