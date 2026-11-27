# Flowline Markets

A responsive charting workspace built with Next.js, TypeScript, Supabase and TradingView Lightweight Charts.

## Current implementation

- Desktop chart workstation with collapsible watchlist and responsive tablet/mobile layouts
- Mobile bottom navigation and touch-friendly chart controls
- Symbol search, watchlist, timeframe selector and chart layout controls
- Candlestick charts, SMA 20 and EMA 50 overlays, horizontal levels and trendlines
- Local persistence for guest watchlists, drawings and layouts
- Supabase email/password authentication, Google OAuth flow and PKCE callback
- Saved chart layouts can be stored in the signed-in user's Supabase account
- Supabase row-level security limits each account to its own saved layouts
- Binance Spot historical candles and WebSocket updates for BTC/USDT and ETH/USDT
- Sample data remains clearly labelled for forex, metals, indices and instruments without a connected feed

## Run locally

~~~bash
npm install
npm run dev
~~~

Create .env.local with:

~~~env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
~~~

Never put a Supabase service-role key in a browser environment.

## Authentication setup

Email/password auth is implemented. Google sign-in uses Supabase OAuth and the PKCE callback at /auth/callback.

To activate Google sign-in:
1. Create a Web OAuth client in Google Cloud Console.
2. Add the production app origin as an authorized JavaScript origin.
3. Add the Supabase callback URL https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback as an authorized redirect URI in Google Cloud.
4. Add the Google Client ID and Client Secret in Supabase Dashboard → Authentication → Sign In / Providers → Google.
5. In Supabase URL Configuration, set the Site URL to the production domain and add https://charting-platform-two.vercel.app/auth/callback to the allowed redirect URLs.

The Google provider cannot complete sign-in until the OAuth client credentials are supplied and enabled in Supabase.

## Saved workspace storage

The schema is in supabase/schema.sql and has been applied to the Flowline Studio Supabase project. The chart_workspaces table has row-level security enabled and ownership policies based on auth.uid().

Signed-in saved layouts sync to the account. Guest layouts and chart drawings are currently stored in that browser/device. Watchlist state is stored locally and is included in new cloud layout snapshots.

## Market data

Binance Spot public market data is used for BTC/USDT and ETH/USDT:
- Historical candles: https://data-api.binance.vision/api/v3/klines
- Live kline stream: wss://data-stream.binance.vision/ws/{symbol}@kline_{interval}

The app uses no Binance API key for public market data. The Binance feed is only a crypto spot feed; it does not provide forex, gold, equities or indices. Those markets remain labelled as sample data until a suitable provider and display/redistribution permissions are configured. Binance public market-data endpoints are documented at https://github.com/binance/binance-spot-api-docs.

## Hosting

- GitHub: https://github.com/Hydro-za/Charting-platform-
- Vercel production project: charting-platform
- Supabase project: ljngozptvqhzjxbberrv (Flowline Studio, eu-west-1)

## Important product limits

This is an evolving charting product, not yet a full TradingView replacement. Lightweight Charts supplies the chart rendering engine; the surrounding charting tools, multi-chart workspaces, full indicator library, alerts, replay, backtesting and licensed multi-asset data still need further development. Simulated prices must never be represented as executable or live quotes.
