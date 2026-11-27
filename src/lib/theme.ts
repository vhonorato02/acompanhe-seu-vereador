export type ThemeMode = "system" | "light" | "dark";

export const THEME_KEY = "asv-theme";
export const LIGHT_THEME_COLOR = "#f6f7f3";
export const DARK_THEME_COLOR = "#0b0e0a";

export function readTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch (error) {
    void error;
  }
  return "system";
}

export function systemDarkMode(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function syncThemeMetadata(mode: ThemeMode): void {
  document.documentElement.dataset.theme = mode;

  const existing = document.querySelector<HTMLMetaElement>('meta[name="theme-color"][data-theme-manual="1"]');
  if (mode === "system") {
    existing?.remove();
    return;
  }

  const color = mode === "dark" ? DARK_THEME_COLOR : LIGHT_THEME_COLOR;
  if (existing) {
    existing.content = color;
    return;
  }

  const meta = document.createElement("meta");
  meta.name = "theme-color";
  meta.dataset.themeManual = "1";
  meta.content = color;
  document.head.appendChild(meta);
}

export function setTheme(mode: ThemeMode): void {
  syncThemeMetadata(mode);
  try {
    if (mode === "system") {
      window.localStorage.removeItem(THEME_KEY);
    } else {
      window.localStorage.setItem(THEME_KEY, mode);
    }
  } catch (error) {
    void error;
  }
}
