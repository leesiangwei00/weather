import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import type { HistoryEntry } from "../types";

export const HISTORY_STORAGE_KEY = "weather.searchHistory";
export const HISTORY_LIMIT = 10;

export interface NewHistoryEntry {
  city: string;
  country: string;
  label: string;
}

const dedupeKey = (city: string, country: string) =>
  `${city}|${country}`.trim().toLowerCase();

export function useSearchHistory() {
  const [entries, setEntries] = useLocalStorage<HistoryEntry[]>(HISTORY_STORAGE_KEY, []);

  /** Prepend a search, moving any existing match for the same place to the top. */
  const addEntry = useCallback(
    (entry: NewHistoryEntry) => {
      setEntries((current) => {
        const key = dedupeKey(entry.city, entry.country);
        const withoutDuplicate = current.filter(
          (item) => dedupeKey(item.city, item.country) !== key,
        );
        const record: HistoryEntry = {
          id: crypto.randomUUID(),
          city: entry.city,
          country: entry.country,
          label: entry.label,
          searchedAt: Date.now(),
        };
        return [record, ...withoutDuplicate].slice(0, HISTORY_LIMIT);
      });
    },
    [setEntries],
  );

  const removeEntry = useCallback(
    (id: string) => {
      setEntries((current) => current.filter((item) => item.id !== id));
    },
    [setEntries],
  );

  return { entries, addEntry, removeEntry };
}
