# Charting Platform

A chart-first, multi-market charting application built with Next.js, TypeScript and TradingView Lightweight Charts.

## Current status — Phase 1 foundation

- Responsive chart workspace for desktop and mobile
- Symbol search and watchlist interactions
- Timeframe selector
- Candlestick chart rendered with Lightweight Charts
- Clean light interface with green/red candles
- Explicit demo-data labelling until a licensed market-data provider is connected

## Run locally

```bash
npm install
npm run dev
```

## Market data

No live market-data provider is connected yet. The initial chart uses clearly labelled illustrative data so the chart engine and interactions can be developed without presenting simulated prices as live market prices.

Before enabling live or historical feeds, choose a provider after checking asset coverage, pricing, rate limits, exchange permissions and redistribution/display licensing.

## Planned architecture

- Frontend: Next.js + React + TypeScript
- Chart engine: TradingView Lightweight Charts
- Market data: provider-independent adapter (to be implemented)
- Backend and user data: Supabase (planned)
- Hosting: Vercel (planned)

## Roadmap

1. Core workspace, chart foundation, drawing tools, two overlay indicators and saved layouts
2. Expanded drawing library, more indicators, multi-pane layouts and cloud-synced chart templates
3. Licensed historical/live data across asset classes
4. Alerts, replay, backtesting and paper trading
5. Journaling, risk tools, analytics and advanced workspaces