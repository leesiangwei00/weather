import type { HistoryEntry } from "../types";
import { SearchHistoryItem } from "./SearchHistoryItem";

interface SearchHistoryProps {
  entries: HistoryEntry[];
  onResearch: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}

export function SearchHistory({
  entries,
  onResearch,
  onDelete,
  disabled = false,
}: SearchHistoryProps) {
  return (
    <section aria-labelledby="search-history-heading" className="glass-panel px-6 py-5 sm:px-7">
      <h2
        id="search-history-heading"
        className="text-sm font-semibold text-slate-800 dark:text-slate-100"
      >
        Search History
      </h2>

      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-600 dark:text-slate-300">No Record</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {entries.map((entry) => (
            <SearchHistoryItem
              key={entry.id}
              entry={entry}
              onResearch={() => onResearch(entry)}
              onDelete={() => onDelete(entry.id)}
              disabled={disabled}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
