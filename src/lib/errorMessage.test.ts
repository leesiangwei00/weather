import { describe, expect, it } from "vitest";
import { toUserMessage } from "./errorMessage";
import { WeatherApiError, type WeatherApiErrorCode } from "./WeatherApiError";

describe("toUserMessage", () => {
  const codes: WeatherApiErrorCode[] = [
    "NOT_FOUND",
    "UNAUTHORIZED",
    "RATE_LIMITED",
    "NETWORK",
    "UNKNOWN",
  ];

  it.each(codes)("returns a non-empty message for %s", (code) => {
    const message = toUserMessage(new WeatherApiError(code, "raw"));
    expect(message).toBeTruthy();
    expect(message).not.toContain("raw");
  });

  it("maps NOT_FOUND to a city-not-found message", () => {
    expect(toUserMessage(new WeatherApiError("NOT_FOUND", "x"))).toMatch(/not found/i);
  });

  it("falls back to the generic message for unknown throwables", () => {
    expect(toUserMessage(new Error("boom"))).toBe(toUserMessage(new WeatherApiError("UNKNOWN", "x")));
    expect(toUserMessage("a string")).toMatch(/something went wrong/i);
  });
});
