import { useCallback, useRef, useState } from "react";
import { fetchCurrentWeather, type WeatherQuery } from "../api/weatherClient";
import type { WeatherResult } from "../types";

type WeatherState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: WeatherResult }
  | { status: "error"; error: unknown };

export type SearchOutcome =
  | { ok: true; data: WeatherResult }
  | { ok: false };

export function useWeather() {
  const [state, setState] = useState<WeatherState>({ status: "idle" });
  const latestRequest = useRef(0);

  const search = useCallback(async (query: WeatherQuery): Promise<SearchOutcome> => {
    const requestId = ++latestRequest.current;
    setState({ status: "loading" });
    try {
      const data = await fetchCurrentWeather(query);
      if (requestId === latestRequest.current) {
        setState({ status: "success", data });
      }
      return { ok: true, data };
    } catch (error) {
      if (requestId === latestRequest.current) {
        setState({ status: "error", error });
      }
      return { ok: false };
    }
  }, []);

  return { state, search };
}
