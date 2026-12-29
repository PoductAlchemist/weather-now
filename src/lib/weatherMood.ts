export type WeatherMoodLabel =
  | "Windy Conditions"
  | "Very Humid"
  | "Extremely Hot"
  | "Hot Day"
  | "Cold Day"
  | "Pleasant Weather";

export interface WeatherMoodInfo {
  label: WeatherMoodLabel;
  emoji: string;
  reason: string;
  badgeClass: string;
  panelClass: string;
}

/**
 * Application-defined Weather Mood classification.
 * Evaluated strictly in priority order:
 * 1. Wind > 30 km/h => Windy Conditions
 * 2. Humidity > 80% => Very Humid
 * 3. Temp > 35°C => Extremely Hot
 * 4. Temp > 28°C => Hot Day
 * 5. Temp < 10°C => Cold Day
 * 6. Otherwise => Pleasant Weather
 */
export function getWeatherMood(
  tempC: number,
  humidity: number,
  windKph: number
): WeatherMoodInfo {
  if (windKph > 30) {
    return {
      label: "Windy Conditions",
      emoji: "🌬️",
      reason: `Wind speed (${windKph} km/h) is above 30 km/h`,
      badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
      panelClass: "bg-sky-50 border-sky-200",
    };
  }

  if (humidity > 80) {
    return {
      label: "Very Humid",
      emoji: "💧",
      reason: `Humidity (${humidity}%) is above 80%`,
      badgeClass: "bg-teal-100 text-teal-800 border-teal-200",
      panelClass: "bg-teal-50 border-teal-200",
    };
  }

  if (tempC > 35) {
    return {
      label: "Extremely Hot",
      emoji: "🥵",
      reason: `Temperature (${tempC}°C) is above 35°C`,
      badgeClass: "bg-red-100 text-red-800 border-red-200",
      panelClass: "bg-red-50 border-red-200",
    };
  }

  if (tempC > 28) {
    return {
      label: "Hot Day",
      emoji: "☀️",
      reason: `Temperature (${tempC}°C) is above 28°C`,
      badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
      panelClass: "bg-orange-50 border-orange-200",
    };
  }

  if (tempC < 10) {
    return {
      label: "Cold Day",
      emoji: "🥶",
      reason: `Temperature (${tempC}°C) is below 10°C`,
      badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
      panelClass: "bg-indigo-50 border-indigo-200",
    };
  }

  return {
    label: "Pleasant Weather",
    emoji: "😊",
    reason: `Mild temperature (${tempC}°C), moderate humidity (${humidity}%), and calm wind (${windKph} km/h)`,
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    panelClass: "bg-emerald-50 border-emerald-200",
  };
}
