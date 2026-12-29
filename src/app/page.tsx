"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { getWeatherMood } from "@/lib/weatherMood";

const POPULAR_CITIES = [
  "New Delhi",
  "Mumbai",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
] as const;

interface WeatherApiResponse {
  location: {
    name: string;
    region: string;
    country: string;
    localtime: string;
  };
  current: {
    last_updated: string;
    temp_c: number;
    feelslike_c: number;
    humidity: number;
    wind_kph: number;
    wind_dir: string;
    condition: {
      text: string;
      icon: string;
    };
  };
  [key: string]: unknown;
}

type JsonTab = "formatted" | "raw";

export default function HomePage() {
  const [query, setQuery] = useState("New Delhi");
  const [activeCity, setActiveCity] = useState<string>("");
  const [weather, setWeather] = useState<WeatherApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [jsonTab, setJsonTab] = useState<JsonTab>("formatted");
  const [copied, setCopied] = useState(false);

  const fetchWeather = useCallback(async (cityInput: string) => {
    const trimmed = cityInput.trim();
    if (!trimmed) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const response = await fetch(
        `/api/weather?city=${encodeURIComponent(trimmed)}`,
        { cache: "no-store" }
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data?.error || `Could not find weather for "${trimmed}".`);
        return;
      }

      setWeather(data as WeatherApiResponse);
      setActiveCity(data?.location?.name ?? trimmed);
      setQuery(trimmed);
    } catch {
      setError("Network error while fetching weather. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchWeather("New Delhi");
  }, [fetchWeather]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    void fetchWeather(query);
  }

  function handleChipClick(city: string) {
    if (loading) return;
    void fetchWeather(city);
  }

  const jsonOutput = weather
    ? jsonTab === "formatted"
      ? JSON.stringify(weather, null, 2)
      : JSON.stringify(weather)
    : "";

  async function handleCopyJson() {
    if (!jsonOutput) return;
    try {
      await navigator.clipboard.writeText(jsonOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy JSON to clipboard.");
    }
  }

  const mood = weather
    ? getWeatherMood(
        weather.current.temp_c,
        weather.current.humidity,
        weather.current.wind_kph
      )
    : null;

  const iconUrl = weather?.current.condition.icon
    ? weather.current.condition.icon.startsWith("//")
      ? `https:${weather.current.condition.icon}`
      : weather.current.condition.icon
    : null;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            WeatherNow
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time global weather, custom Weather Mood classification, and live
            WeatherAPI JSON inspector.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-xs">
          Powered by WeatherAPI
        </span>
      </header>

      {/* Search Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:flex-row"
          aria-label="Search city weather"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any city worldwide (e.g., Tokyo, London, Mumbai)..."
            disabled={loading}
            aria-label="City name"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:bg-blue-400"
          >
            {loading && (
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                aria-hidden="true"
              />
            )}
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {/* Popular Cities */}
        <div className="mt-5">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Popular Cities
          </p>
          <div className="flex flex-wrap gap-2">
            {POPULAR_CITIES.map((city) => {
              const isSelected =
                activeCity.toLowerCase() === city.toLowerCase() ||
                (city === "New Delhi" && activeCity.toLowerCase() === "delhi");
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleChipClick(city)}
                  disabled={loading}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}
      </section>

      {/* Current Weather */}
      {loading && !weather && (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
          Loading weather data...
        </section>
      )}

      {weather && mood && (
        <div className="mt-6 space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              {/* Location & Condition */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  Current Weather
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                  {weather.location.name}
                </h2>
                <p className="text-sm text-slate-600">
                  {[weather.location.region, weather.location.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Local time: {weather.location.localtime}
                </p>
              </div>

              {/* Temp & Actual Weather Condition */}
              <div className="flex items-center gap-4">
                {iconUrl && (
                  <img
                    src={iconUrl}
                    alt={weather.current.condition.text}
                    width={64}
                    height={64}
                    className="h-16 w-16 shrink-0"
                  />
                )}
                <div>
                  <div className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                    {weather.current.temp_c}°C
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-slate-700">
                    Actual Condition: {weather.current.condition.text}
                  </p>
                </div>
              </div>
            </div>

            {/* Weather Mood (separate from Actual Weather Condition) */}
            <div
              className={`mt-6 flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${mood.panelClass}`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Weather Mood
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${mood.badgeClass}`}
                  >
                    {mood.emoji} {mood.label}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{mood.reason}</p>
              </div>
              <p className="text-[11px] text-slate-500">
                Application-defined classification
              </p>
            </div>

            {/* Metrics Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">Feels Like</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {weather.current.feelslike_c}°C
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">Humidity</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {weather.current.humidity}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">Wind Speed</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {weather.current.wind_kph} km/h
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Wind Direction
                </p>
                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {weather.current.wind_dir}
                </p>
              </div>
            </div>

            <p className="mt-4 text-right text-xs text-slate-500">
              Last updated: {weather.current.last_updated}
            </p>
          </section>

          {/* API Response Viewer */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  API Response Viewer
                </h2>
                <p className="text-xs text-slate-500">
                  Actual WeatherAPI payload for {weather.location.name} (API key
                  never exposed)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div
                  role="tablist"
                  aria-label="JSON view format"
                  className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={jsonTab === "raw"}
                    onClick={() => setJsonTab("raw")}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                      jsonTab === "raw"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Raw JSON
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={jsonTab === "formatted"}
                    onClick={() => setJsonTab("formatted")}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                      jsonTab === "formatted"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Formatted JSON
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  {copied ? "Copied!" : "Copy JSON"}
                </button>
              </div>
            </div>

            <pre className="mt-4 max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 whitespace-pre-wrap break-all">
              {jsonOutput}
            </pre>
          </section>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-8 text-center text-xs text-slate-500">
        WeatherNow &middot; Next.js App Router, TypeScript, Tailwind CSS &amp;
        WeatherAPI
      </footer>
    </main>
  );
}
