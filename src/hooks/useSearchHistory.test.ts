import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  HISTORY_LIMIT,
  HISTORY_STORAGE_KEY,
  useSearchHistory,
} from "./useSearchHistory";

const entry = (city: string, country = "MY") => ({
  city,
  country,
  label: `${city}, ${country}`,
});

beforeEach(() => {
  window.localStorage.clear();
});

describe("useSearchHistory", () => {
  it("adds new searches to the front", () => {
    const { result } = renderHook(() => useSearchHistory());

    act(() => result.current.addEntry(entry("Johor")));
    act(() => result.current.addEntry(entry("Osaka", "JP")));

    expect(result.current.entries.map((item) => item.label)).toEqual([
      "Osaka, JP",
      "Johor, MY",
    ]);
  });

  it("moves a repeated place to the front without duplicating it", () => {
    const { result } = renderHook(() => useSearchHistory());

    act(() => result.current.addEntry(entry("Johor")));
    act(() => result.current.addEntry(entry("Osaka", "JP")));
    act(() => result.current.addEntry(entry("johor")));

    expect(result.current.entries).toHaveLength(2);
    expect(result.current.entries[0].label).toBe("johor, MY");
  });

  it("caps the list at HISTORY_LIMIT", () => {
    const { result } = renderHook(() => useSearchHistory());

    act(() => {
      for (let i = 0; i < HISTORY_LIMIT + 5; i += 1) {
        result.current.addEntry(entry(`City${i}`));
      }
    });

    expect(result.current.entries).toHaveLength(HISTORY_LIMIT);
    expect(result.current.entries[0].label).toBe(`City${HISTORY_LIMIT + 4}, MY`);
  });

  it("removes an entry by id", () => {
    const { result } = renderHook(() => useSearchHistory());

    act(() => result.current.addEntry(entry("Johor")));
    const id = result.current.entries[0].id;
    act(() => result.current.removeEntry(id));

    expect(result.current.entries).toHaveLength(0);
  });

  it("persists entries to localStorage", () => {
    const { result } = renderHook(() => useSearchHistory());

    act(() => result.current.addEntry(entry("Johor")));

    const stored = JSON.parse(window.localStorage.getItem(HISTORY_STORAGE_KEY) ?? "[]");
    expect(stored).toHaveLength(1);
    expect(stored[0].label).toBe("Johor, MY");
  });

  it("hydrates from existing localStorage on mount", () => {
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify([{ id: "1", city: "Seoul", country: "KR", label: "Seoul, KR", searchedAt: 1 }]),
    );

    const { result } = renderHook(() => useSearchHistory());

    expect(result.current.entries[0].label).toBe("Seoul, KR");
  });
});
