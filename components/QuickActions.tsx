interface Props {
  title: string;
  subtitle: string;
  items: string[];
  onRun: (query: string) => void;
}

export function QuickActions({ title, subtitle, items, onRun }: Props) {
  return (
    <div className="ui-panel relative overflow-hidden">
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-blue-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-violet-400/20 blur-2xl" />

      <div className="relative">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">✨ {title}</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {items.slice(0, 6).map((item) => (
            <button
              key={item}
              onClick={() => onRun(item)}
              className="group rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-700 dark:hover:bg-slate-800"
            >
              <span className="inline-flex items-center gap-1">
                <span className="text-blue-600 transition group-hover:translate-x-0.5 dark:text-blue-300">→</span>
                {item}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
