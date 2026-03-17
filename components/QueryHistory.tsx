import { QueryHistoryItem } from "@/lib/types";

interface Props {
  items: QueryHistoryItem[];
  title: string;
  onRun: (query: string) => void;
}

export function QueryHistory({ items, title, onRun }: Props) {
  return (
    <div className="ui-panel">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h3>
      {!items.length ? (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">No queries yet.</p>
      ) : (
        <div className="mt-3 space-y-2">
          {items
            .slice(-6)
            .reverse()
            .map((item, index) => (
              <button
                key={`${item.query}-${index}`}
                onClick={() => onRun(item.query)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-700 dark:hover:bg-slate-800"
              >
                {item.query}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
