# Gold Price Monitor

Responsive gold dashboard built directly in this folder with:

- React + TypeScript + Emotion
- Express + TypeScript API proxy
- Recharts for data visualization
- MetalpriceAPI for live and historical gold pricing

## Setup

1. Copy `.env.example` to `.env`
2. Add your real `GOLD_API_KEY`
3. Install dependencies with `npm install`
4. Start both apps with `npm run dev`

Client runs on `http://localhost:5173`.
Server runs on `http://localhost:3001`.

## Available scripts

- `npm run dev`
- `npm run build`
- `npm run test`

## Notes

- The API key stays on the server only.
- `1d` history uses the provider's hourly endpoint.
- `7d` and `30d` history use the provider's timeframe endpoint.

