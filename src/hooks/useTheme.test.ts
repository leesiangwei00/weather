import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { THEME_STORAGE_KEY, useTheme } from "./useTheme";

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
});

afterEach(() => {
  document.documentElement.classList.remove("dark");
});

describe("useTheme", () => {
  it("defaults to light when the system preference is not dark", () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("light");
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("toggles between light and dark and reflects it on <html>", () => {
    const { result } = renderHook(() => useTheme());

    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");

    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe("light");
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("persists the choice and restores it on the next mount", () => {
    const first = renderHook(() => useTheme());
    act(() => first.result.current.toggleTheme());

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe(JSON.stringify("dark"));

    first.unmount();
    const second = renderHook(() => useTheme());
    expect(second.result.current.theme).toBe("dark");
  });
});
