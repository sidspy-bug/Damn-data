import { SupportedLanguage } from "@/lib/types";

type UIText = {
  appTitle: string;
  appSubtitle: string;
  language: string;
  uploadCsv: string;
  askPlaceholder: string;
  runQuery: string;
  thinking: string;
  parsing: string;
  totalViews: string;
  totalLikes: string;
  totalComments: string;
  totalEngagement: string;
  aiInsight: string;
  suggestedQueries: string;
  schemaTitle: string;
  metrics: string;
  dimensions: string;
  timeColumns: string;
  chartTitlePrefix: string;
  uploadPrompt: string;
  noChartData: string;
  queryHistory: string;
  datasetRows: string;
  detectedColumns: string;
  darkMode: string;
  lightMode: string;
  brightness: string;
  suggestions: string[];
};

const UI_TEXT: Record<SupportedLanguage, UIText> = {
  en: {
    appTitle: "Conversational AI BI Dashboard",
    appSubtitle: "Upload a CSV, ask in natural language, and get instant charts + insights.",
    language: "Language",
    uploadCsv: "Upload CSV",
    askPlaceholder: "Ask: Show views by category",
    runQuery: "Run Query",
    thinking: "Thinking...",
    parsing: "Parsing...",
    totalViews: "Total Views",
    totalLikes: "Total Likes",
    totalComments: "Total Comments",
    totalEngagement: "Total Engagement",
    aiInsight: "AI Insight",
    suggestedQueries: "Try these questions",
    schemaTitle: "Your data fields",
    metrics: "Number fields",
    dimensions: "Category fields",
    timeColumns: "Date fields",
    chartTitlePrefix: "Business chart",
    uploadPrompt: "Upload data to render chart",
    noChartData: "Run a query to render chart data",
    queryHistory: "Recent Queries",
    datasetRows: "Rows",
    detectedColumns: "Columns",
    darkMode: "Dark Mode",
    lightMode: "Light Mode",
    brightness: "Brightness",
    suggestions: [
      "Show views by category",
      "Compare engagement by region",
      "Show sentiment trend",
      "Only show English videos",
      "Show share of views by platform"
    ]
  },
  hi: {
    appTitle: "संवादी AI BI डैशबोर्ड",
    appSubtitle: "CSV अपलोड करें, प्राकृतिक भाषा में पूछें, और तुरंत चार्ट व इनसाइट्स पाएं।",
    language: "भाषा",
    uploadCsv: "CSV अपलोड करें",
    askPlaceholder: "पूछें: श्रेणी के अनुसार व्यूज़ दिखाएँ",
    runQuery: "क्वेरी चलाएँ",
    thinking: "सोच रहा है...",
    parsing: "पार्स हो रहा है...",
    totalViews: "कुल व्यूज़",
    totalLikes: "कुल लाइक्स",
    totalComments: "कुल कमेंट्स",
    totalEngagement: "कुल एंगेजमेंट",
    aiInsight: "AI इनसाइट",
    suggestedQueries: "सुझाई गई क्वेरी",
    schemaTitle: "पहचाना गया स्कीमा",
    metrics: "मेट्रिक्स",
    dimensions: "डाइमेंशन",
    timeColumns: "समय कॉलम",
    chartTitlePrefix: "चार्ट",
    uploadPrompt: "चार्ट के लिए डेटा अपलोड करें",
    noChartData: "चार्ट डेटा दिखाने के लिए क्वेरी चलाएँ",
    queryHistory: "हाल की क्वेरी",
    datasetRows: "पंक्तियाँ",
    detectedColumns: "कॉलम",
    darkMode: "डार्क मोड",
    lightMode: "लाइट मोड",
    brightness: "ब्राइटनेस",
    suggestions: [
      "श्रेणी के अनुसार व्यूज़ दिखाएँ",
      "क्षेत्र के अनुसार एंगेजमेंट तुलना करें",
      "सेंटिमेंट ट्रेंड दिखाएँ",
      "केवल अंग्रेज़ी वीडियो दिखाएँ",
      "प्लेटफॉर्म के अनुसार व्यूज़ का हिस्सा दिखाएँ"
    ]
  },
  es: {
    appTitle: "Panel BI Conversacional con IA",
    appSubtitle: "Sube un CSV, pregunta en lenguaje natural y obtén gráficos e insights al instante.",
    language: "Idioma",
    uploadCsv: "Subir CSV",
    askPlaceholder: "Pregunta: Mostrar vistas por categoría",
    runQuery: "Ejecutar",
    thinking: "Pensando...",
    parsing: "Procesando...",
    totalViews: "Vistas Totales",
    totalLikes: "Me Gusta Totales",
    totalComments: "Comentarios Totales",
    totalEngagement: "Interacción Total",
    aiInsight: "Insight de IA",
    suggestedQueries: "Consultas sugeridas",
    schemaTitle: "Esquema detectado",
    metrics: "Métricas",
    dimensions: "Dimensiones",
    timeColumns: "Columnas de tiempo",
    chartTitlePrefix: "Gráfico",
    uploadPrompt: "Sube datos para mostrar el gráfico",
    noChartData: "Ejecuta una consulta para mostrar el gráfico",
    queryHistory: "Consultas recientes",
    datasetRows: "Filas",
    detectedColumns: "Columnas",
    darkMode: "Modo oscuro",
    lightMode: "Modo claro",
    brightness: "Brillo",
    suggestions: [
      "Mostrar vistas por categoría",
      "Comparar interacción por región",
      "Mostrar tendencia de sentimiento",
      "Mostrar solo videos en inglés",
      "Mostrar participación de vistas por plataforma"
    ]
  },
  fr: {
    appTitle: "Tableau de bord BI conversationnel IA",
    appSubtitle: "Importez un CSV, posez une question en langage naturel et obtenez des graphiques + insights.",
    language: "Langue",
    uploadCsv: "Importer CSV",
    askPlaceholder: "Demander : Afficher les vues par catégorie",
    runQuery: "Exécuter",
    thinking: "Analyse...",
    parsing: "Traitement...",
    totalViews: "Vues Totales",
    totalLikes: "Likes Totaux",
    totalComments: "Commentaires Totaux",
    totalEngagement: "Engagement Total",
    aiInsight: "Insight IA",
    suggestedQueries: "Requêtes suggérées",
    schemaTitle: "Schéma détecté",
    metrics: "Métriques",
    dimensions: "Dimensions",
    timeColumns: "Colonnes temporelles",
    chartTitlePrefix: "Graphique",
    uploadPrompt: "Importez des données pour afficher le graphique",
    noChartData: "Exécutez une requête pour afficher le graphique",
    queryHistory: "Requêtes récentes",
    datasetRows: "Lignes",
    detectedColumns: "Colonnes",
    darkMode: "Mode sombre",
    lightMode: "Mode clair",
    brightness: "Luminosité",
    suggestions: [
      "Afficher les vues par catégorie",
      "Comparer l'engagement par région",
      "Afficher la tendance du sentiment",
      "Afficher uniquement les vidéos en anglais",
      "Afficher la part des vues par plateforme"
    ]
  }
};

export const getUIText = (language: SupportedLanguage): UIText => UI_TEXT[language] ?? UI_TEXT.en;
