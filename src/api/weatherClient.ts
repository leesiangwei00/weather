import { WeatherApiError, type WeatherApiErrorCode } from "../lib/WeatherApiError";
import type { WeatherResult } from "../types";

const ENDPOINT = "https://api.openweathermap.org/data/2.5/weather";

export interface WeatherQuery {
  city: string;
  country?: string;
}

/** Shape of the fields we consume from the OpenWeather "current weather" response. */
interface OpenWeatherResponse {
  name: string;
  dt: number;
  timezone: number;
  weather: Array<{ main: string }>;
  main: { temp: number; temp_min: number; temp_max: number; humidity: number };
  sys?: { country?: string };
}

/** Fetch current weather for a city (+ optional country code) via AJAX. */
export async function fetchCurrentWeather(query: WeatherQuery): Promise<WeatherResult> {
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!apiKey) {
    throw new WeatherApiError("UNAUTHORIZED", "VITE_OPENWEATHER_API_KEY is not set");
  }

  const location = [query.city.trim(), query.country?.trim()]
    .filter(Boolean)
    .join(",");
  const url =
    `${ENDPOINT}?q=${encodeURIComponent(location)}` +
    `&units=metric&appid=${encodeURIComponent(apiKey)}`;

  let response: Response;
  try {
    response = await fetch(url);
  } catch (cause) {
    throw new WeatherApiError("NETWORK", "Weather request failed to reach the server", { cause });
  }

  if (!response.ok) {
    throw new WeatherApiError(
      statusToCode(response.status),
      `OpenWeather responded with ${response.status}`,
    );
  }

  let payload: OpenWeatherResponse;
  try {
    payload = (await response.json()) as OpenWeatherResponse;
  } catch (cause) {
    throw new WeatherApiError("UNKNOWN", "Weather response was not valid JSON", { cause });
  }

  return normalize(payload);
}

function statusToCode(status: number): WeatherApiErrorCode {
  switch (status) {
    case 401:
      return "UNAUTHORIZED";
    case 404:
      return "NOT_FOUND";
    case 429:
      return "RATE_LIMITED";
    default:
      return "UNKNOWN";
  }
}

function normalize(payload: OpenWeatherResponse): WeatherResult {
  const condition = payload.weather?.[0];
  return {
    city: payload.name,
    country: payload.sys?.country ?? "",
    condition: condition?.main ?? "Unknown",
    temperature: payload.main.temp,
    temperatureMin: payload.main.temp_min,
    temperatureMax: payload.main.temp_max,
    humidity: payload.main.humidity,
    observedAtUnix: payload.dt,
    timezoneOffsetSeconds: payload.timezone,
  };
}
