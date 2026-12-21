import { useState } from "react";

/** localStorage throws in some private modes and when storage is disabled. */
export function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function write(key: string, value: string | null) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* The in-memory React state still works for this visit. */
  }
}
export function usePersistedState<T extends string = string>(
  key: string,
  initial: T,
  valid: (v: string) => v is T = (v): v is T => true,
) {
  const [value, set] = useState<T>(() => {
    const stored = read(key);
    return stored != null && valid(stored) ? stored : initial;
  });
  return [
    value,
    (next: T) => {
      set(next);
      write(key, next);
    },
  ] as const;
}
