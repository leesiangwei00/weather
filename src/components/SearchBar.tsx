import { useId, type FormEvent } from "react";
import { SearchIcon } from "./icons";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  isLoading: boolean;
  /** Client-side validation message shown beneath the field. */
  validationMessage?: string;
}

export function SearchBar({
  value,
  onChange,
  onSearch,
  isLoading,
  validationMessage,
}: SearchBarProps) {
  const inputId = useId();
  const errorId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">
            City and country
          </label>
          <input
            id={inputId}
            name="location"
            type="text"
            autoComplete="off"
            placeholder="City, Country — e.g. Johor, MY"
            className="search-field"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-invalid={validationMessage ? true : undefined}
            aria-describedby={validationMessage ? errorId : undefined}
          />
        </div>
        <button
          type="submit"
          className="search-button"
          disabled={isLoading}
          aria-label="Search"
        >
          {isLoading ? <Spinner /> : <SearchIcon width={18} height={18} />}
        </button>
      </div>

      {validationMessage ? (
        <p
          id={errorId}
          role="alert"
          className="mt-2 inline-block rounded-lg bg-rose-500/90 px-3 py-1 text-sm text-white shadow-sm"
        >
          {validationMessage}
        </p>
      ) : null}
    </form>
  );
}

function Spinner() {
  return (
    <span
      className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/40 border-t-white"
      aria-hidden="true"
    />
  );
}
