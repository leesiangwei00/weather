export interface WeatherResult {
  /** City name as resolved by the API. */
  city: string;
  /** ISO-3166 country code as resolved by the API (may be empty). */
  country: string;
  /** Short condition headline, e.g. "Clouds" (weather[0].main). */
  condition: string;
  temperature: number;
  temperatureMin: number;
  temperatureMax: number;
  humidity: number;
  /** Observation timestamp from the API (`dt`), in seconds since epoch (UTC). */
  observedAtUnix: number;
  /** Location's UTC offset from the API (`timezone`), in seconds. */
  timezoneOffsetSeconds: number;
}

export interface HistoryEntry {
  id: string;
  /** Stored so the entry can be re-queried against the API. */
  city: string;
  country: string;
  /** Pre-formatted display label, e.g. "Johor, MY". */
  label: string;
  /** When the search was made, in milliseconds since epoch (device local). */
  searchedAt: number;
}
