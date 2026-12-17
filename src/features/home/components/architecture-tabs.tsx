"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

export type ArchitectureTab = { id: string; label: string; panel: ReactNode };

/** Index the key moves to in a list of `count` tabs, or null for keys the tablist doesn't handle. */
function nextIndex(key: string, current: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
      return (current + 1) % count;
    case "ArrowLeft":
      return (current - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

/**
 * WAI-ARIA tabs with automatic activation: arrows (wrapping), Home and End move focus and selection,
 * and only the selected tab is in the tab order. Panels arrive server-rendered; inactive ones stay in the DOM, hidden.
 */
export function ArchitectureTabs({ tabs, label }: { tabs: ArchitectureTab[]; label: string }) {
  const [selected, setSelected] = useState(0);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next = nextIndex(event.key, selected, tabs.length);
    if (next === null) return;
    event.preventDefault();
    setSelected(next);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div data-testid="architecture-tabs">
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
        {tabs.map((tab, index) => {
          const isSelected = index === selected;
          return (
            <button
              key={tab.id}
              id={`architecture-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`architecture-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelected(index)}
              className={`min-h-11 rounded-sm border px-3 font-mono text-xs uppercase tracking-[0.12em] transition-colors duration-200 sm:px-4 ${
                isSelected
                  ? "border-brand bg-surface-2 font-semibold text-ink"
                  : "border-line bg-bg/60 text-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          id={`architecture-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`architecture-tab-${tab.id}`}
          hidden={index !== selected}
          className="mt-6 sm:mt-8"
        >
          {tab.panel}
        </div>
      ))}
    </div>
  );
}
