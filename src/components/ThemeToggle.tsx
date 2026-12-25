"use client";

import { useEffect, useSyncExternalStore } from "react";

export type ThemeMode = "dark" | "light";

const THEME_STORAGE_KEY = "planGeneral365_theme";
const THEME_EVENT = "pg365-theme-change";

function subscribe(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getSnapshot(): ThemeMode {
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "light" ? "light" : "dark";
}

function getServerSnapshot(): ThemeMode {
  return "dark";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    document.documentElement.dataset.theme = next;
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <button
      type="button"
      className="btn ghost sync-btn"
      onClick={toggleTheme}
      title={
        theme === "dark"
          ? "Passer au thème clair (crème & sauge)"
          : "Passer au thème sombre dynamique"
      }
      aria-label="Changer de thème"
    >
      {theme === "dark" ? "☀️ Thème doux" : "🌙 Thème dynamique"}
    </button>
  );
}
