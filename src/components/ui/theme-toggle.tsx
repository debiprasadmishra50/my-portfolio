"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useRef, useSyncExternalStore, type KeyboardEvent } from "react";
import {
  DARK_QUERY,
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  applyTheme,
  parsePreference,
  type ThemePreference,
} from "@/lib/theme";

const OPTIONS: Record<ThemePreference, { label: string; Icon: LucideIcon }> = {
  light: { label: "Light", Icon: Sun },
  dark: { label: "Dark", Icon: Moon },
  system: { label: "System", Icon: Monitor },
};

const listeners = new Set<() => void>();

function systemDark(): boolean {
  return window.matchMedia(DARK_QUERY).matches;
}

function getSnapshot(): ThemePreference {
  return parsePreference(document.documentElement.dataset.themePref ?? null);
}

function getServerSnapshot(): ThemePreference {
  return "system";
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const media = window.matchMedia(DARK_QUERY);
  const onSystemChange = () => {
    if (getSnapshot() === "system") applyTheme(document.documentElement, "system", media.matches);
    onChange();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    applyTheme(document.documentElement, parsePreference(event.newValue), media.matches);
    onChange();
  };
  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
  };
}

function setPreference(pref: ThemePreference) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    // Storage unavailable (private mode): the choice still applies for this page view.
  }
  applyTheme(document.documentElement, pref, systemDark());
  listeners.forEach((listener) => listener());
}

/** Light / dark / system switch as a radio group (arrow keys move and select). */
/** `touch` keeps 44 px buttons at every width (used inside the mobile menu). */
export function ThemeToggle({ touch = false }: { touch?: boolean }) {
  const preference = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const buttons = useRef<Partial<Record<ThemePreference, HTMLButtonElement | null>>>({});

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const focused = THEME_PREFERENCES.find((pref) => buttons.current[pref] === event.target);
    const index = THEME_PREFERENCES.indexOf(focused ?? preference);
    const next = THEME_PREFERENCES[(index + step + THEME_PREFERENCES.length) % THEME_PREFERENCES.length];
    setPreference(next);
    buttons.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      onKeyDown={onKeyDown}
      className="flex items-center rounded-full border border-line bg-surface/80 p-0.5"
    >
      {THEME_PREFERENCES.map((pref) => {
        const { label, Icon } = OPTIONS[pref];
        const checked = pref === preference;
        return (
          <button
            key={pref}
            ref={(element) => {
              buttons.current[pref] = element;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={label}
            title={label}
            tabIndex={checked ? 0 : -1}
            onClick={() => setPreference(pref)}
            className={`inline-flex size-11 items-center justify-center rounded-full transition-colors duration-150 ${touch ? "" : "sm:size-9"} ${
              checked ? "bg-brand-gradient text-on-brand" : "text-muted hover:text-ink"
            }`}
          >
            <Icon aria-hidden="true" className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
