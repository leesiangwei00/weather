import { useState } from "react";
import { ErrorBanner } from "./components/ErrorBanner";
import { SearchBar } from "./components/SearchBar";
import { SearchHistory } from "./components/SearchHistory";
import { ThemeToggle } from "./components/ThemeToggle";
import { WeatherCard } from "./components/WeatherCard";
import { useSearchHistory } from "./hooks/useSearchHistory";
import { useTheme } from "./hooks/useTheme";
import { useWeather } from "./hooks/useWeather";
import { toUserMessage } from "./lib/errorMessage";
import { formatLocation, parseLocationInput } from "./lib/format";
import type { HistoryEntry } from "./types";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { state, search } = useWeather();
  const { entries, addEntry, removeEntry } = useSearchHistory();

  const [locationInput, setLocationInput] = useState("");
  const [validationMessage, setValidationMessage] = useState<string>();

  const runSearch = async (rawInput: string) => {
    const { city, country } = parseLocationInput(rawInput);
    if (!city) {
      setValidationMessage("Please enter a city name.");
      return;
    }
    setValidationMessage(undefined);

    const outcome = await search({ city, country: country || undefined });
    if (outcome.ok) {
      addEntry({
        city: outcome.data.city,
        country: outcome.data.country,
        label: formatLocation(outcome.data.city, outcome.data.country),
      });
    }
  };

  const handleInputChange = (value: string) => {
    setLocationInput(value);
    if (validationMessage) {
      setValidationMessage(undefined);
    }
  };

  const handleSearch = () => {
    void runSearch(locationInput);
  };

  const handleResearch = (entry: HistoryEntry) => {
    const nextInput = formatLocation(entry.city, entry.country);
    setLocationInput(nextInput);
    void runSearch(nextInput);
  };

  const weather = state.status === "success" ? state.data : null;
  const isLoading = state.status === "loading";
  const errorMessage = state.status === "error" ? toUserMessage(state.error) : null;

  return (
    <main className="mx-auto flex min-h-full w-full max-w-lg flex-col gap-4 px-4 py-8 sm:py-12">
      <div className="flex justify-end">
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </div>

      <SearchBar
        value={locationInput}
        onChange={handleInputChange}
        onSearch={handleSearch}
        isLoading={isLoading}
        validationMessage={validationMessage}
      />

      {errorMessage ? <ErrorBanner message={errorMessage} /> : null}

      <div className="mt-10" aria-live="polite">
        <WeatherCard weather={weather} isLoading={isLoading} />
      </div>

      <SearchHistory
        entries={entries}
        onResearch={handleResearch}
        onDelete={removeEntry}
        disabled={isLoading}
      />
    </main>
  );
}
