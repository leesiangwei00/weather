import { formatSearchTime } from "../lib/format";
import type { HistoryEntry } from "../types";
import { SearchIcon, TrashIcon } from "./icons";

interface SearchHistoryItemProps {
  entry: HistoryEntry;
  onResearch: () => void;
  onDelete: () => void;
  disabled?: boolean;
}

export function SearchHistoryItem({
  entry,
  onResearch,
  onDelete,
  disabled = false,
}: SearchHistoryItemProps) {
  return (
    <li className="history-row">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-slate-900 dark:text-white">{entry.label}</p>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {formatSearchTime(entry.searchedAt)}
        </p>
      </div>
      <button
        type="button"
        className="icon-btn"
        onClick={onResearch}
        disabled={disabled}
        aria-label={`Search ${entry.label} again`}
      >
        <SearchIcon />
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={onDelete}
        disabled={disabled}
        aria-label={`Delete ${entry.label} from history`}
      >
        <TrashIcon />
      </button>
    </li>
  );
}
