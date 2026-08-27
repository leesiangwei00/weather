import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useLocalStorage } from "./useLocalStorage";

const KEY = "test.key";

beforeEach(() => {
  window.localStorage.clear();
});

describe("useLocalStorage", () => {
  it("returns the initial value when nothing is stored", () => {
    const { result } = renderHook(() => useLocalStorage(KEY, "fallback"));
    expect(result.current[0]).toBe("fallback");
  });

  it("invokes a factory initial value only when nothing is stored", () => {
    const factory = vi.fn(() => "made");
    window.localStorage.setItem(KEY, JSON.stringify("stored"));

    const { result } = renderHook(() => useLocalStorage(KEY, factory));

    expect(result.current[0]).toBe("stored");
    expect(factory).not.toHaveBeenCalled();
  });

  it("hydrates from a stored JSON value", () => {
    window.localStorage.setItem(KEY, JSON.stringify({ a: 1 }));
    const { result } = renderHook(() => useLocalStorage(KEY, {}));
    expect(result.current[0]).toEqual({ a: 1 });
  });

  it("falls back to the initial value when the stored entry is corrupt", () => {
    window.localStorage.setItem(KEY, "{not json");
    const { result } = renderHook(() => useLocalStorage(KEY, "safe"));
    expect(result.current[0]).toBe("safe");
  });

  it("persists updates back to localStorage", () => {
    const { result } = renderHook(() => useLocalStorage(KEY, 0));

    act(() => result.current[1](5));

    expect(result.current[0]).toBe(5);
    expect(window.localStorage.getItem(KEY)).toBe("5");
  });
});
