interface Props {
  items: string[];
  onPick: (query: string) => void;
  title?: string;
}

export function SuggestedQueries({ items, onPick, title }: Props) {
  return (
    <div className="ui-panel">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title ?? "Suggested Queries"}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item}
            onClick={() => onPick(item)}
            className="btn-chip"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
