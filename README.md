# WeatherNow

Real-time global weather dashboard built with Next.js (App Router), TypeScript, Tailwind CSS v4, and [WeatherAPI](https://www.weatherapi.com/).

Search any city worldwide to see current conditions, an application-defined **Weather Mood** classification, and the raw/formatted WeatherAPI JSON payload.

## Features

- City search + popular-city quick chips (defaults to New Delhi)
- Current temperature, feels-like, humidity, wind speed/direction, condition icon
- Weather Mood: prioritized classification (Windy > Very Humid > Extremely Hot > Hot > Cold > Pleasant) in `src/lib/weatherMood.ts`
- API Response Viewer with Raw/Formatted JSON tabs and Copy JSON
- Server-only API route (`src/app/api/weather/route.ts`) — the API key is never exposed to the client

## Tech Stack

- Next.js 15 / React 19 / TypeScript
- Tailwind CSS v4
- WeatherAPI.com `current.json`

## Getting Started

```bash
npm install
```

Create `.env.local` (see `.env.example`):

```
WEATHER_API_KEY=your_weatherapi_key_here
```

Get a free key from https://www.weatherapi.com/ and paste it into `.env.local`.

```bash
npm run dev    # http://localhost:3000
npm run build  # production build
npm run start  # production server
```

## Deployment (Vercel)

1. Push this repo to GitHub (`.env.local` is gitignored — never commit it).
2. Import the repo at https://vercel.com/new
3. Add environment variable: `WEATHER_API_KEY` = your WeatherAPI key
4. Deploy — no framework overrides needed (Next.js is auto-detected).

## Project Structure

```
src/
  app/
    page.tsx              # UI (client)
    layout.tsx
    globals.css
    api/weather/route.ts  # server proxy to WeatherAPI
  lib/
    weatherMood.ts        # Weather Mood classification logic
```
