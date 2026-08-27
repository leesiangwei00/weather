export type WeatherApiErrorCode =
  | "NOT_FOUND"
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "NETWORK"
  | "UNKNOWN";

/**
 * The single error type the weather layer throws. Every failure — HTTP status,
 * network drop, malformed payload, missing key — is normalized into one of these
 * so the UI has exactly one shape to handle.
 */
export class WeatherApiError extends Error {
  readonly code: WeatherApiErrorCode;

  constructor(code: WeatherApiErrorCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "WeatherApiError";
    this.code = code;
  }
}
