import axios from "axios";
import { AIChartPlan, DatasetSchema, QueryHistoryItem, SupportedLanguage } from "@/lib/types";

interface GeminiTextResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

const GEMINI_MODEL = "gemini-2.0-flash";

const getEndpoint = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("Missing GEMINI_API_KEY.");
  return `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`;
};

const extractText = (payload: GeminiTextResponse): string => {
  return payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
};

const safeJsonParse = <T>(text: string): T | null => {
  try {
    return JSON.parse(text) as T;
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
};

const askGeminiText = async (prompt: string): Promise<string> => {
  const endpoint = getEndpoint();

  const response = await axios.post<GeminiTextResponse>(
    endpoint,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "text/plain"
      }
    },
    {
      headers: { "Content-Type": "application/json" }
    }
  );

  return extractText(response.data);
};

export const translateText = async (
  text: string,
  sourceLanguage: SupportedLanguage,
  targetLanguage: SupportedLanguage
): Promise<string> => {
  if (!text || sourceLanguage === targetLanguage) return text;

  const prompt = `Translate text from ${sourceLanguage} to ${targetLanguage}. Return only translated text.\n\nText: ${text}`;
  const translated = await askGeminiText(prompt);
  return translated || text;
};

export const planQuery = async (params: {
  query: string;
  schema: DatasetSchema;
  columns: string[];
  history: QueryHistoryItem[];
}): Promise<AIChartPlan> => {
  const prompt = `You are an analytics planner for a BI dashboard. Analyze user intent and map it to dataset columns.
Return STRICT JSON only with shape:
{
  "chartType": "bar | line | pie | histogram",
  "xAxis": "column_name",
  "yAxis": "column_name",
  "aggregation": "sum | avg | count",
  "insight": "useful insight in 1-3 short sentences",
  "filter": { "column": "column_name", "value": "value" } | null
}

Rules:
- Use only provided column names.
- If query is follow-up, use history context.
- Choose meaningful xAxis/yAxis.
- Prefer count when no metric is requested.
- Insight must be practical and specific: mention top/bottom pattern, anomaly or trend, and one recommended next question.
- Keep insight concise and user-friendly for non-technical users.
- Write in very simple language. Avoid jargon. Explain numbers in plain words.
- When useful, mention what action a creator/manager should take next in one short line.

Columns: ${JSON.stringify(params.columns)}
Schema: ${JSON.stringify(params.schema)}
History: ${JSON.stringify(params.history.slice(-4))}
User Query: ${params.query}`;

  const text = await askGeminiText(prompt);
  const parsed = safeJsonParse<AIChartPlan>(text);

  if (!parsed) {
    return {
      chartType: "bar",
      xAxis: params.schema.dimensions[0] ?? params.columns[0],
      yAxis: params.schema.metrics[0] ?? params.columns[1] ?? params.columns[0],
      aggregation: "sum",
      insight: "Unable to parse AI output. Showing default chart.",
      filter: null
    };
  }

  return parsed;
};
