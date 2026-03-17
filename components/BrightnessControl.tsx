interface Props {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

export function BrightnessControl({ value, onChange, label }: Props) {
  const increase = () => onChange(Math.min(130, value + 5));
  const decrease = () => onChange(Math.max(60, value - 5));

  return (
    <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white px-2 py-1.5 shadow-sm sm:w-auto dark:border-slate-700 dark:bg-slate-900">
      <button
        onClick={decrease}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-sm transition hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
        title="Decrease brightness"
      >
        🌘
      </button>
      <div className="min-w-[90px] text-center">
        <p className="text-[11px] font-semibold text-slate-500">{label ?? "Brightness"}</p>
        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{value}%</p>
      </div>
      <button
        onClick={increase}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-50 text-sm transition hover:bg-yellow-100 dark:bg-yellow-900/40 dark:hover:bg-yellow-900/60"
        title="Increase brightness"
      >
        🌞
      </button>
    </div>
  );
}
