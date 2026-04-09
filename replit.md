# AI Investment Advisor

## Overview

A professional, full-stack AI investment advisory system with Bloomberg Terminal-inspired UI. Allows users to manage portfolios, analyze risk profiles, get AI-generated investment recommendations, and chat with an AI advisor.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS (artifacts/investment-advisor)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: OpenAI GPT-5.2 via Replit AI Integrations
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Architecture

- `artifacts/investment-advisor` — React + Vite frontend (dark Bloomberg Terminal theme)
- `artifacts/api-server` — Express REST API server
- `lib/db` — Drizzle ORM schema and database client
- `lib/api-spec` — OpenAPI specification (source of truth)
- `lib/api-client-react` — Generated React Query hooks
- `lib/api-zod` — Generated Zod validation schemas
- `lib/integrations-openai-ai-server` — OpenAI SDK client (Replit AI Integrations)

## Features

- **Dashboard** — Portfolio overview with total value, returns, top gainers, market sentiment
- **Market Overview** — Live indices (S&P 500, NASDAQ, Dow Jones), economic indicators, tracked assets
- **Portfolio Management** — Create/manage portfolios, add/edit holdings, allocation analysis with Recharts
- **Risk Profiles** — User risk profiling (conservative/moderate/aggressive), investment horizons, goals
- **AI Recommendations** — GPT-5.2 generates personalized, diversified portfolio recommendations
- **AI Advisor Chat** — Streaming SSE chat with investment-focused AI assistant
- **Portfolio Analysis** — Sector/asset allocation, gain/loss metrics, performance rankings

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Database Schema

- `risk_profiles` — User risk profile settings
- `portfolios` — Investment portfolios
- `holdings` — Individual asset holdings within portfolios
- `recommendations` — AI-generated investment recommendations
- `conversations` — AI advisor chat conversations
- `messages` — Chat messages within conversations

## API Routes

All routes are prefixed with `/api`:
- `/risk-profiles` — CRUD risk profiles
- `/portfolios` — CRUD portfolios + holdings management
- `/portfolios/:id/analysis` — Portfolio analysis metrics
- `/recommendations` — AI recommendation generation and retrieval
- `/market-data/summary` — Market indices and economic indicators
- `/market-data/assets` — Tracked market assets
- `/dashboard/overview` — Aggregated dashboard data
- `/openai/conversations` — AI chat conversation management
- `/openai/conversations/:id/messages` — SSE streaming chat

## AI Integration

Uses Replit AI Integrations for OpenAI access (no user API key needed). Charges are billed to Replit credits.
- Recommendation generation: `gpt-5.2` with JSON response format
- Chat advisor: `gpt-5.2` with streaming SSE

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
