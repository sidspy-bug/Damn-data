import { SupportedLanguage } from "@/lib/types";

export const LANGUAGE_OPTIONS: Array<{ code: SupportedLanguage; label: string }> = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" }
];

export const detectLanguage = (text: string): SupportedLanguage => {
  const trimmed = text.trim();
  if (!trimmed) return "en";

  const hasDevanagari = /[\u0900-\u097F]/.test(trimmed);
  if (hasDevanagari) return "hi";

  const frenchHints = /(bonjour|montrer|compar|répartition|analyse|tendance)/i.test(trimmed);
  if (frenchHints) return "fr";

  const spanishHints = /(hola|mostrar|comparar|distribución|analítica|tendencia)/i.test(trimmed);
  if (spanishHints) return "es";

  return "en";
};
