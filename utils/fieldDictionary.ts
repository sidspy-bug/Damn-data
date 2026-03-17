import { SupportedLanguage } from "@/lib/types";

type DictionaryByLanguage = Record<SupportedLanguage, Record<string, string>>;

const DICTIONARY: DictionaryByLanguage = {
  en: {
    timestamp: "Date-time when the video performance event was recorded.",
    video_id: "Unique identifier for each video.",
    category: "Content category of the video (e.g., Gaming, Music, Education).",
    language: "Primary spoken language used in the video.",
    region: "Geographic market/region associated with the video activity.",
    duration_sec: "Video duration in seconds.",
    views: "Total number of views.",
    likes: "Total number of likes.",
    comments: "Total number of comments.",
    shares: "Total number of shares.",
    sentiment_score: "Audience sentiment score from -1 (negative) to +1 (positive).",
    ads_enabled: "Whether monetization/ads are enabled for the video (true/false)."
  },
  hi: {
    timestamp: "वीडियो प्रदर्शन रिकॉर्ड होने का दिन और समय।",
    video_id: "हर वीडियो का यूनिक पहचानकर्ता।",
    category: "वीडियो की सामग्री श्रेणी (जैसे Gaming, Music, Education)।",
    language: "वीडियो की मुख्य बोली जाने वाली भाषा।",
    region: "वीडियो गतिविधि से संबंधित भौगोलिक क्षेत्र।",
    duration_sec: "वीडियो की लंबाई (सेकंड में)।",
    views: "कुल व्यूज़।",
    likes: "कुल लाइक्स।",
    comments: "कुल कमेंट्स।",
    shares: "कुल शेयर।",
    sentiment_score: "ऑडियंस सेंटिमेंट स्कोर: -1 (नकारात्मक) से +1 (सकारात्मक)।",
    ads_enabled: "वीडियो पर विज्ञापन/मॉनेटाइज़ेशन सक्षम है या नहीं (true/false)।"
  },
  es: {
    timestamp: "Fecha y hora en que se registró el evento de rendimiento.",
    video_id: "Identificador único de cada video.",
    category: "Categoría de contenido del video (p. ej., Gaming, Music, Education).",
    language: "Idioma principal hablado en el video.",
    region: "Región geográfica asociada con la actividad del video.",
    duration_sec: "Duración del video en segundos.",
    views: "Número total de vistas.",
    likes: "Número total de me gusta.",
    comments: "Número total de comentarios.",
    shares: "Número total de compartidos.",
    sentiment_score: "Puntuación de sentimiento de -1 (negativo) a +1 (positivo).",
    ads_enabled: "Indica si la monetización/anuncios están habilitados (true/false)."
  },
  fr: {
    timestamp: "Date et heure d’enregistrement de la performance de la vidéo.",
    video_id: "Identifiant unique de chaque vidéo.",
    category: "Catégorie de contenu (ex. Gaming, Music, Education).",
    language: "Langue principale parlée dans la vidéo.",
    region: "Région géographique liée à l’activité de la vidéo.",
    duration_sec: "Durée de la vidéo en secondes.",
    views: "Nombre total de vues.",
    likes: "Nombre total de likes.",
    comments: "Nombre total de commentaires.",
    shares: "Nombre total de partages.",
    sentiment_score: "Score de sentiment de -1 (négatif) à +1 (positif).",
    ads_enabled: "Indique si la monétisation/publicités est activée (true/false)."
  }
};

export const getFieldDescription = (column: string, language: SupportedLanguage): string => {
  const key = column.trim().toLowerCase();
  return DICTIONARY[language]?.[key] ?? DICTIONARY.en[key] ?? "No description available.";
};
