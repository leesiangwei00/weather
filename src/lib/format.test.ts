import { describe, expect, it } from "vitest";
import {
  formatDegrees,
  formatHumidity,
  formatLocation,
  formatObservationTime,
  formatSearchTime,
  parseLocationInput,
} from "./format";

describe("formatDegrees", () => {
  it("rounds to a whole degree with a degree sign", () => {
    expect(formatDegrees(26.4)).toBe("26°");
    expect(formatDegrees(29.5)).toBe("30°");
    expect(formatDegrees(-0.2)).toBe("0°");
  });
});

describe("formatHumidity", () => {
  it("rounds to a whole percentage", () => {
    expect(formatHumidity(58)).toBe("58%");
    expect(formatHumidity(57.6)).toBe("58%");
  });
});

describe("formatObservationTime", () => {
  it("expresses the instant in the location's local wall-clock (DD-MM-YYYY hh:mm)", () => {
    // 2021-03-16 07:15:00 UTC, +08:00 -> 03:15 PM local.
    expect(formatObservationTime(1615878900, 28800)).toBe("16-03-2021 03:15pm");
  });

  it("handles negative UTC offsets", () => {
    // Same instant, -05:00 -> 02:15 AM local.
    expect(formatObservationTime(1615878900, -18000)).toBe("16-03-2021 02:15am");
  });
});

describe("formatSearchTime", () => {
  it("renders a DD-MM-YYYY hh:mm{am,pm} timestamp", () => {
    expect(formatSearchTime(Date.now())).toMatch(/^\d{2}-\d{2}-\d{4} \d{2}:\d{2}(am|pm)$/);
  });
});

describe("formatLocation", () => {
  it("joins city and country, dropping an empty country", () => {
    expect(formatLocation("Johor", "MY")).toBe("Johor, MY");
    expect(formatLocation("Singapore", "")).toBe("Singapore");
  });
});

describe("parseLocationInput", () => {
  it("splits a 'City, Country' string, trimming each part", () => {
    expect(parseLocationInput("Johor, MY")).toEqual({ city: "Johor", country: "MY" });
    expect(parseLocationInput("  Kuala Lumpur , my ")).toEqual({
      city: "Kuala Lumpur",
      country: "my",
    });
  });

  it("treats a bare value as a city with no country", () => {
    expect(parseLocationInput("Tokyo")).toEqual({ city: "Tokyo", country: "" });
    expect(parseLocationInput("")).toEqual({ city: "", country: "" });
  });
});
