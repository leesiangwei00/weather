import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchCurrentWeather } from "./weatherClient";
import { WeatherApiError } from "../lib/WeatherApiError";

const sampleResponse = {
  name: "Johor Bahru",
  dt: 1615878900,
  timezone: 28800,
  weather: [{ main: "Clouds" }],
  main: { temp: 30.2, temp_min: 30.2, temp_max: 33, humidity: 58 },
  sys: { country: "MY" },
};

function mockFetch(body: unknown, init: { ok?: boolean; status?: number } = {}) {
  const ok = init.ok ?? true;
  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    status: init.status ?? (ok ? 200 : 500),
    json: async () => body,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.stubEnv("VITE_OPENWEATHER_API_KEY", "test-key");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("fetchCurrentWeather", () => {
  it("builds the request URL from city, country, units and key", async () => {
    const fetchMock = mockFetch(sampleResponse);

    await fetchCurrentWeather({ city: "Johor", country: "MY" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain("q=Johor%2CMY");
    expect(url).toContain("units=metric");
    expect(url).toContain("appid=test-key");
  });

  it("omits the country segment when none is given", async () => {
    const fetchMock = mockFetch(sampleResponse);

    await fetchCurrentWeather({ city: "Johor" });

    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain("q=Johor&");
  });

  it("normalizes the response into a WeatherResult", async () => {
    mockFetch(sampleResponse);

    const result = await fetchCurrentWeather({ city: "Johor" });

    expect(result).toEqual({
      city: "Johor Bahru",
      country: "MY",
      condition: "Clouds",
      temperature: 30.2,
      temperatureMin: 30.2,
      temperatureMax: 33,
      humidity: 58,
      observedAtUnix: 1615878900,
      timezoneOffsetSeconds: 28800,
    });
  });

  it.each([
    [404, "NOT_FOUND"],
    [401, "UNAUTHORIZED"],
    [429, "RATE_LIMITED"],
    [500, "UNKNOWN"],
  ] as const)("maps HTTP %i to a %s WeatherApiError", async (status, code) => {
    mockFetch({ message: "nope" }, { ok: false, status });

    await expect(fetchCurrentWeather({ city: "xxx" })).rejects.toMatchObject({
      name: "WeatherApiError",
      code,
    });
  });

  it("wraps a network failure as NETWORK", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(fetchCurrentWeather({ city: "Johor" })).rejects.toMatchObject({ code: "NETWORK" });
  });

  it("rejects with UNAUTHORIZED when the API key is missing", async () => {
    vi.stubEnv("VITE_OPENWEATHER_API_KEY", "");
    const fetchMock = mockFetch(sampleResponse);

    await expect(fetchCurrentWeather({ city: "Johor" })).rejects.toBeInstanceOf(WeatherApiError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
