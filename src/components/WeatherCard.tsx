import {
  formatDegrees,
  formatHumidity,
  formatLocation,
  formatObservationTime,
} from "../lib/format";
import type { WeatherResult } from "../types";
import { WeatherArt } from "./WeatherArt";

interface WeatherCardProps {
  weather: WeatherResult | null;
  isLoading: boolean;
}

export function WeatherCard({ weather, isLoading }: WeatherCardProps) {
  return (
    <article className="glass-panel relative overflow-visible px-6 py-6 sm:px-7">
      <WeatherArt
        condition={weather?.condition ?? "Clear"}
        className="pointer-events-none absolute -right-3 -top-14 h-36 w-36 object-contain
          drop-shadow-xl sm:-right-6 sm:-top-16 sm:h-44 sm:w-44"
      />

      <h1 className="text-sm font-medium text-slate-700 dark:text-slate-200">Today's Weather</h1>

      {isLoading ? (
        <WeatherCardSkeleton />
      ) : weather ? (
        <WeatherDetails weather={weather} />
      ) : (
        <p className="mt-6 max-w-[16rem] text-sm text-slate-600 dark:text-slate-300">
          Search for a city above to see today's weather.
        </p>
      )}
    </article>
  );
}

function WeatherDetails({ weather }: { weather: WeatherResult }) {
  return (
    <div className="animate-fade-in">
      <p className="mt-1 text-6xl font-bold tracking-tight text-violet-700 dark:text-white sm:text-7xl">
        {formatDegrees(weather.temperature)}
      </p>
      <p className="mt-1 flex gap-3 text-xs text-slate-600 dark:text-slate-300">
        <span>H: {formatDegrees(weather.temperatureMax)}</span>
        <span>L: {formatDegrees(weather.temperatureMin)}</span>
      </p>

      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">
            {formatLocation(weather.city, weather.country)}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {formatObservationTime(weather.observedAtUnix, weather.timezoneOffsetSeconds)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-slate-900 dark:text-white">{weather.condition}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Humidity: {formatHumidity(weather.humidity)}
          </p>
        </div>
      </div>
    </div>
  );
}

function WeatherCardSkeleton() {
  return (
    <div
      className="animate-pulse"
      role="status"
      aria-busy="true"
      aria-label="Loading weather"
    >
      <div className="mt-2 h-14 w-32 rounded-lg bg-white/40 dark:bg-white/15" />
      <div className="mt-2 h-3 w-24 rounded bg-white/40 dark:bg-white/15" />
      <div className="mt-6 flex justify-between">
        <div className="space-y-2">
          <div className="h-3 w-28 rounded bg-white/40 dark:bg-white/15" />
          <div className="h-3 w-36 rounded bg-white/40 dark:bg-white/15" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-16 rounded bg-white/40 dark:bg-white/15" />
          <div className="h-3 w-24 rounded bg-white/40 dark:bg-white/15" />
        </div>
      </div>
    </div>
  );
}
