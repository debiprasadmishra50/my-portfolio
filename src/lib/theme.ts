export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";
export const THEME_PREFERENCES: readonly ThemePreference[] = ["light", "dark", "system"];
export const DARK_QUERY = "(prefers-color-scheme: dark)";

export function parsePreference(raw: string | null): ThemePreference {
  return raw === "light" || raw === "dark" || raw === "system" ? raw : "system";
}

export function resolveTheme(pref: ThemePreference, systemDark: boolean): ResolvedTheme {
  if (pref === "system") return systemDark ? "dark" : "light";
  return pref;
}

/** Applies a resolved theme to <html>: the `dark` class, `color-scheme` and the stored preference marker. */
export function applyTheme(root: HTMLElement, pref: ThemePreference, systemDark: boolean): void {
  const theme = resolveTheme(pref, systemDark);
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  root.dataset.themePref = pref;
}

/**
 * Runs in <head> before first paint (static export: no server to read a cookie).
 * Constant string, no user input. Mirrors parsePreference + applyTheme.
 */
export const themeInitScript = `(function(){var d=document.documentElement,p="system";try{var s=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(s==="light"||s==="dark"||s==="system")p=s}catch(e){}var k=p==="dark"||(p==="system"&&window.matchMedia(${JSON.stringify(
  DARK_QUERY,
)}).matches);d.classList.toggle("dark",k);d.classList.add("js");d.style.colorScheme=k?"dark":"light";d.dataset.themePref=p})();`;
