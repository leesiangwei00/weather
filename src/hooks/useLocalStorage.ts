import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

/**
 * State that mirrors itself into localStorage. The initial value is read lazily
 * (once) and every access is guarded, so the app keeps working in memory when
 * storage is unavailable or the stored value is corrupt. `initialValue` may be a
 * factory, which is only invoked when nothing valid is stored.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T),
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const raw = safeReadStorage(key);
    if (raw !== null) {
      try {
        return JSON.parse(raw) as T;
      } catch {
        // Corrupt entry — fall back to the initial value.
      }
    }
    return initialValue instanceof Function ? initialValue() : initialValue;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private mode / quota exceeded — ignore and stay in-memory.
    }
  }, [key, value]);

  return [value, setValue];
}

function safeReadStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
