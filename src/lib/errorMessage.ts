import { WeatherApiError, type WeatherApiErrorCode } from "./WeatherApiError";

const MESSAGES: Record<WeatherApiErrorCode, string> = {
  NOT_FOUND: "City not found. Check the city and country code, then try again.",
  UNAUTHORIZED: "Weather service key is missing, invalid, or not yet active.",
  RATE_LIMITED: "Too many requests. Please wait a moment and try again.",
  NETWORK: "Network error. Check your connection and try again.",
  UNKNOWN: "Something went wrong while fetching the weather. Please try again.",
};

/** Central mapping from any thrown value to a user-facing message. */
export function toUserMessage(error: unknown): string {
  if (error instanceof WeatherApiError) {
    return MESSAGES[error.code];
  }
  return MESSAGES.UNKNOWN;
}
