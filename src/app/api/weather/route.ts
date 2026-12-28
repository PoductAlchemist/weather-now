import { NextRequest, NextResponse } from "next/server";

const WEATHER_API_BASE = "https://api.weatherapi.com/v1/current.json";

export async function GET(request: NextRequest) {
  const city = request.nextUrl.searchParams.get("city")?.trim() ?? "";

  if (!city) {
    return NextResponse.json(
      { error: "Please enter a city name." },
      { status: 400 }
    );
  }

  const apiKey = process.env.WEATHER_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Server is missing WEATHER_API_KEY. Add it to .env.local and restart the server.",
      },
      { status: 500 }
    );
  }

  const url = `${WEATHER_API_BASE}?key=${encodeURIComponent(
    apiKey
  )}&q=${encodeURIComponent(city)}`;

  try {
    const response = await fetch(url, {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      const apiMessage =
        typeof data?.error?.message === "string"
          ? data.error.message.replaceAll(apiKey, "[REDACTED]")
          : "Unable to fetch weather for that city.";

      // Map WeatherAPI invalid-location error (1006) cleanly to 404
      const status =
        data?.error?.code === 1006 || response.status === 400 ? 404 : response.status;

      return NextResponse.json({ error: apiMessage }, { status });
    }

    // Return the actual WeatherAPI payload (never includes the API key)
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to reach WeatherAPI. Please try again." },
      { status: 502 }
    );
  }
}
