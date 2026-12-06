// Appearance (owner, 2026-12-06): Fluently opens in dark mode unless the member chooses light or
// "match my computer". The choice lives in a cookie so the first paint is already right.
export const THEME_COOKIE = "fluently-theme";
export const THEMES = ["dark", "light", "system"] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = "dark";

export function parseTheme(value: string | undefined): Theme {
  return (THEMES as readonly string[]).includes(value ?? "") ? (value as Theme) : DEFAULT_THEME;
}
