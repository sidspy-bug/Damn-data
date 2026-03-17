interface Props {
  enabled: boolean;
  onToggle: () => void;
  darkLabel?: string;
  lightLabel?: string;
}

export function DarkModeToggle({ enabled, onToggle, darkLabel, lightLabel }: Props) {
  return (
    <button
      onClick={onToggle}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-100 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
    >
      <span aria-hidden>{enabled ? "☀️" : "🌙"}</span>
      <span className="hidden sm:inline">{enabled ? (lightLabel ?? "Light Mode") : (darkLabel ?? "Dark Mode")}</span>
      <span className="sm:hidden">Theme</span>
    </button>
  );
}
