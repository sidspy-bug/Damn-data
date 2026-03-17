import { SupportedLanguage } from "@/lib/types";
import { LANGUAGE_OPTIONS } from "@/utils/translation";

interface Props {
  value: SupportedLanguage;
  onChange: (value: SupportedLanguage) => void;
  label?: string;
}

export function LanguageSelector({ value, onChange, label }: Props) {
  return (
    <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
      <label className="text-sm text-slate-600 dark:text-slate-300">{label ?? "Language"}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SupportedLanguage)}
        className="min-w-[140px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm outline-none ring-blue-500 transition focus:ring-2 sm:flex-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        {LANGUAGE_OPTIONS.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
}
