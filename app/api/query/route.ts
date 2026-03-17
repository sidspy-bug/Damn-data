import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { planQuery, translateText } from "@/lib/gemini";
import { buildFallbackPlan } from "@/lib/fallbackPlanner";
import { DatasetSchema, QueryHistoryItem, SupportedLanguage } from "@/lib/types";

type RequestBody = {
  query: string;
  language: SupportedLanguage;
  detectedLanguage: SupportedLanguage;
  schema: DatasetSchema;
  columns: string[];
  history: QueryHistoryItem[];
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as RequestBody;

    const sourceLanguage = body.detectedLanguage || body.language || "en";

    try {
      const queryInEnglish =
        sourceLanguage === "en"
          ? body.query
          : await translateText(body.query, sourceLanguage, "en");

      const chartPlan = await planQuery({
        query: queryInEnglish,
        schema: body.schema,
        columns: body.columns,
        history: body.history || []
      });

      const translatedInsight =
        body.language === "en"
          ? chartPlan.insight
          : await translateText(chartPlan.insight ?? "", "en", body.language);

      return NextResponse.json({
        ...chartPlan,
        insight: translatedInsight || chartPlan.insight || "No insight generated."
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const fallback = buildFallbackPlan({
          query: body.query,
          schema: body.schema,
          columns: body.columns,
          history: body.history || []
        });

        const reason = status ? `Gemini API status ${status}` : "Gemini API unavailable";
        const fallbackInsightWithReason = `${fallback.insight} (${reason})`;

        let translatedFallbackInsight = fallbackInsightWithReason;
        if (body.language !== "en") {
          try {
            translatedFallbackInsight =
              (await translateText(fallbackInsightWithReason, "en", body.language)) || fallbackInsightWithReason;
          } catch {
            translatedFallbackInsight = fallbackInsightWithReason;
          }
        }

        return NextResponse.json({
          ...fallback,
          insight: translatedFallbackInsight
        });
      }

      throw error;
    }
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to process query",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
