# Conversational AI BI Dashboard

A Next.js app that lets non-technical users upload CSV data and ask natural-language questions to generate charts and insights.

## Tech stack

- Next.js (App Router)
- Tailwind CSS
- Recharts
- PapaParse
- Axios
- Google Gemini API

## Features

- CSV upload and schema detection (metrics, dimensions, time columns)
- Conversational query input with follow-up context
- Gemini-powered chart planning and insights
- Dynamic chart rendering (bar, line, pie, histogram)
- KPI cards (views, likes, comments, engagement)
- AI insights panel
- Suggested queries
- Multilingual workflow (English, Hindi, Spanish, French)

## Setup

1. Install dependencies
   - `npm install`
2. Add env variable
   - Copy `.env.example` to `.env.local`
   - Set `GEMINI_API_KEY`
3. Start dev server
   - `npm run dev`

## Main files

- `app/page.tsx` - dashboard UI shell
- `app/api/query/route.ts` - query processing endpoint
- `lib/gemini.ts` - Gemini integration and translation helpers
- `hooks/useDashboard.ts` - dashboard data and query state
- `utils/csv.ts` - CSV parsing and schema inference
- `charts/DynamicChart.tsx` - chart renderer
