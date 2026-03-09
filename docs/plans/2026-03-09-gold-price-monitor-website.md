# Gold Price Monitor Website Plan

## Summary
Build a new in-place project in `/Users/geoffrey/Desktop/AI/gold_price_monitor` using `React + TypeScript + Emotion` for the frontend and a small `Node + Express + TypeScript` backend for safe real-API syncing. The site will be a responsive dashboard that shows live gold pricing in `USD` and `CNY`, summary metrics, and multiple charts across desktop, tablet, and mobile layouts.

The plan document to create once Plan Mode is lifted is: `docs/plans/2026-03-09-gold-price-monitor-website.md`.

## Key Changes
- Initialize the project directly in the current folder, not as a nested app, with one repo containing:
  - `client/` for the React app
  - `server/` for the API proxy
  - shared root config for TypeScript, scripts, env examples, and README
- Frontend:
  - Use `Vite` with React and TypeScript.
  - Use `@emotion/react` and `@emotion/styled` for all styling.
  - Build a dashboard page with:
    - hero price cards for current `USD/oz` and converted `CNY/oz`
    - change/trend cards
    - at least 3 charts: recent trend line, short-window area chart, and comparison chart for USD vs CNY
    - responsive grid that collapses from multi-column desktop to stacked mobile cards
  - Add loading, stale-data, and API-error states that remain usable on small screens.
- Backend:
  - Use `Express` with typed service modules.
  - Integrate a real free-tier metals API, defaulting to `Metals.Dev` and falling back to `MetalpriceAPI` only if the required history coverage is missing during implementation validation.
  - Keep the provider key server-side in `.env`.
  - Poll/cache upstream responses to respect free-tier limits and return normalized JSON to the client.
- Data model and internal API:
  - `GET /api/gold/spot`
    - returns current gold spot data with timestamp, `usdPerOunce`, `cnyPerOunce`, and delta fields
  - `GET /api/gold/history?range=1d|7d|30d`
    - returns normalized chart points with ISO timestamp, USD value, and CNY value
  - Shared TypeScript types for API responses and chart points so client/server stay aligned.
- Responsive behavior:
  - Define breakpoints up front for mobile, tablet, desktop.
  - Make charts horizontally safe on narrow screens with reduced tick density and adaptive card sizing.
  - Ensure the primary metrics remain above the fold on common phone widths.

## Public Interfaces and Types
- Add environment variables:
  - `GOLD_API_KEY`
  - `GOLD_API_BASE_URL` if provider override is needed
  - `PORT` for the backend
- Add shared types for:
  - `GoldSpotResponse`
  - `GoldHistoryResponse`
  - `GoldHistoryRange = '1d' | '7d' | '30d'`
  - `GoldChartPoint`
- Add package scripts at the repo root for dev, build, and test orchestration across client and server.

## Test Plan
- Backend unit tests:
  - provider adapter maps upstream payloads into normalized spot/history shapes
  - USD-to-CNY conversion and timestamp handling are correct
  - cache behavior prevents unnecessary upstream calls within the TTL
  - provider failures return stable error payloads
- Frontend component/integration tests:
  - dashboard renders loading, success, empty, and error states
  - chart range switching requests the correct API endpoint
  - mobile layout keeps cards and charts readable at narrow widths
- End-to-end smoke checks:
  - local dev starts both client and server from this folder
  - dashboard loads live data through the backend proxy
  - resizing between phone, tablet, and desktop preserves usable layout
- Acceptance scenarios:
  - user can open the site and immediately see live gold prices in USD and CNY
  - user can view multiple time ranges without broken charts
  - user never sees the external API key in client code or network requests to the third-party provider

## Assumptions and Defaults
- Use a dashboard-only v1; no converter, alerts, auth, or persistence.
- Default visual focus is market-style pricing in ounces, with CNY shown alongside USD rather than replacing it.
- Use a light, finance-oriented visual design unless later revised during implementation.
- Save the implementation plan markdown to `docs/plans/2026-03-09-gold-price-monitor-website.md` as the first mutating step after Plan Mode ends.
- Because Plan Mode is still active in this session, I have not created files or scaffolded the project yet.

