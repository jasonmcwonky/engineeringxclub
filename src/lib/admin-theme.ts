import { useCallback, useSyncExternalStore } from "react";

export type AdminTheme = "white" | "grey" | "black";

const KEY = "engineeringx-admin-theme";
const EVENT = "engineeringx-admin-theme-change";

function read(): AdminTheme {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "grey" || value === "black" ? value : "white";
  } catch {
    return "white";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/** The admin's own theme. Lives only in this browser, never in the database. */
export function useAdminTheme(): [AdminTheme, (theme: AdminTheme) => void] {
  const theme = useSyncExternalStore(subscribe, read, (): AdminTheme => "white");
  const setTheme = useCallback((next: AdminTheme) => {
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      /* storage can be blocked in private mode */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [theme, setTheme];
}