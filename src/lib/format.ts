const pad = (value: number): string => value.toString().padStart(2, "0");

/**
 * `DD-MM-YYYY hh:mmam` — the format used in the Figma mock (e.g. "01-09-2022 09:41am").
 * When `utc` is true the Date's UTC fields are read (used for a location's local
 * wall-clock, which we produce by pre-shifting the instant).
 */
function formatDateTime(date: Date, utc: boolean): string {
  const day = utc ? date.getUTCDate() : date.getDate();
  const month = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
  const year = utc ? date.getUTCFullYear() : date.getFullYear();
  const hours = utc ? date.getUTCHours() : date.getHours();
  const minutes = utc ? date.getUTCMinutes() : date.getMinutes();

  const period = hours < 12 ? "am" : "pm";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;

  return `${pad(day)}-${pad(month)}-${year} ${pad(hour12)}:${pad(minutes)}${period}`;
}

/** Rounded whole-degree value with a degree sign, e.g. "26°". */
export function formatDegrees(celsius: number): string {
  return `${Math.round(celsius)}°`;
}

export function formatHumidity(percent: number): string {
  return `${Math.round(percent)}%`;
}

/**
 * Observation time in the searched location's local wall-clock. `dt` and `offset`
 * are both in seconds; shifting the instant by the offset and reading it as UTC
 * yields the local time without needing a timezone database.
 */
export function formatObservationTime(unixSeconds: number, offsetSeconds: number): string {
  return formatDateTime(new Date((unixSeconds + offsetSeconds) * 1000), true);
}

export function formatSearchTime(msEpoch: number): string {
  return formatDateTime(new Date(msEpoch), false);
}

export function formatLocation(city: string, country: string): string {
  return country ? `${city}, ${country}` : city;
}

/** Split a free-text "City, Country" entry into its parts (country optional). */
export function parseLocationInput(input: string): { city: string; country: string } {
  const [city, ...rest] = input.split(",");
  return { city: city.trim(), country: rest.join(",").trim() };
}
