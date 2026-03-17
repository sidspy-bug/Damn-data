import { SupportedLanguage } from "@/lib/types";

interface Props {
  language: SupportedLanguage;
}

const CONTENT: Record<SupportedLanguage, { title: string; items: string[] }> = {
  en: {
    title: "Easy guide",
    items: [
      "Upload your CSV file first.",
      "Ask simple questions like: Show views by category.",
      "Read AI insight as business action: what is doing well and what to improve next."
    ]
  },
  hi: {
    title: "सरल गाइड",
    items: [
      "पहले अपनी CSV फ़ाइल अपलोड करें।",
      "सरल प्रश्न पूछें, जैसे: श्रेणी के अनुसार व्यूज़ दिखाएँ।",
      "AI इनसाइट को बिज़नेस एक्शन की तरह पढ़ें: क्या अच्छा चल रहा है और आगे क्या सुधारना है।"
    ]
  },
  es: {
    title: "Guía fácil",
    items: [
      "Primero sube tu archivo CSV.",
      "Haz preguntas simples, por ejemplo: Mostrar vistas por categoría.",
      "Lee el insight de IA como acción de negocio: qué va bien y qué mejorar después."
    ]
  },
  fr: {
    title: "Guide simple",
    items: [
      "Importez d'abord votre fichier CSV.",
      "Posez des questions simples, par exemple : Afficher les vues par catégorie.",
      "Lisez l'insight IA comme une action métier : ce qui fonctionne et ce qu'il faut améliorer ensuite."
    ]
  }
};

export function UserHelpPanel({ language }: Props) {
  const content = CONTENT[language] ?? CONTENT.en;

  return (
    <div className="ui-panel mb-4">
      <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">💡 {content.title}</h3>
      <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
        {content.items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span className="mt-0.5 text-blue-500">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
