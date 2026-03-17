import { SupportedLanguage } from "@/lib/types";
import { getFieldDescription } from "@/utils/fieldDictionary";

interface Props {
  columns: string[];
  language: SupportedLanguage;
}

export function SchemaColumnList({ columns, language }: Props) {
  if (!columns.length) {
    return <p className="text-slate-400">-</p>;
  }

  return (
    <ul className="space-y-2">
      {columns.map((column) => (
        <li key={column} className="rounded-lg border border-slate-200/90 bg-slate-50/70 p-2.5 dark:border-slate-700 dark:bg-slate-900/60">
          <p className="font-semibold text-slate-800 dark:text-slate-100">{column}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300">{getFieldDescription(column, language)}</p>
        </li>
      ))}
    </ul>
  );
}
