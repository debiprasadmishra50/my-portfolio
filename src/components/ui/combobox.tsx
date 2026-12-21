"use client";

import { AlertCircle, Check, ChevronDown } from "lucide-react";
import { Fragment, useState, type KeyboardEvent } from "react";

export type ComboboxOption = { value: string; label: string; group?: string; keywords?: readonly string[] };

type ComboboxProps = {
  id: string;
  label: string;
  /** Form field name of the hidden input that carries the selected value. */
  name: string;
  options: readonly ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  emptyText?: string;
  className?: string;
};

function matches(option: ComboboxOption, query: string): boolean {
  const haystack = [option.label, option.group ?? "", ...(option.keywords ?? [])].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

/** Options grouped by `group`, groups in order of first appearance. */
function groupOptions(options: readonly ComboboxOption[]): { group: string | undefined; options: ComboboxOption[] }[] {
  const groups = new Map<string | undefined, ComboboxOption[]>();
  for (const option of options) {
    const list = groups.get(option.group) ?? [];
    list.push(option);
    groups.set(option.group, list);
  }
  return [...groups.entries()].map(([group, list]) => ({ group, options: list }));
}

/**
 * Editable combobox with list autocomplete (WAI-ARIA 1.2 pattern): typing filters the grouped listbox, the active
 * option is tracked with `aria-activedescendant` so focus stays in the input. ArrowUp/Down, Home/End, Enter selects,
 * Escape and Tab close. The chosen value is submitted through a hidden input named `name`.
 */
export function Combobox({
  id,
  label,
  name,
  options,
  value,
  onChange,
  error,
  required = false,
  placeholder,
  emptyText = "No matching option",
  className = "",
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  // null: not editing, the input shows the selected option's label.
  const [query, setQuery] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const listboxId = `${id}-listbox`;
  const errorId = `${id}-error`;
  const optionId = (option: ComboboxOption) => `${id}-option-${option.value}`;

  const selected = options.find((option) => option.value === value);
  const filtered = query ? options.filter((option) => matches(option, query)) : options;
  const groups = groupOptions(filtered);
  // Flattened in rendered order, so keyboard movement follows what is on screen.
  const ordered = groups.flatMap((group) => group.options);
  const active = open ? ordered[activeIndex] : undefined;

  function moveTo(index: number) {
    setActiveIndex(index);
    const option = ordered[index];
    if (option) document.getElementById(optionId(option))?.scrollIntoView({ block: "nearest" });
  }

  function openList(index?: number) {
    setOpen(true);
    const selectedIndex = ordered.findIndex((option) => option.value === value);
    moveTo(index ?? (selectedIndex >= 0 ? selectedIndex : 0));
  }

  function close() {
    setOpen(false);
    setActiveIndex(-1);
    // An emptied input clears the selection; any other unconfirmed text reverts to the selected label.
    if (query === "" && value) onChange("");
    setQuery(null);
  }

  function select(option: ComboboxOption) {
    onChange(option.value);
    setQuery(null);
    setOpen(false);
    setActiveIndex(-1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const last = ordered.length - 1;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) openList();
        else if (last >= 0) moveTo(activeIndex >= last ? 0 : activeIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) openList(last);
        else if (last >= 0) moveTo(activeIndex <= 0 ? last : activeIndex - 1);
        break;
      case "Home":
        if (!open || last < 0) return;
        event.preventDefault();
        moveTo(0);
        break;
      case "End":
        if (!open || last < 0) return;
        event.preventDefault();
        moveTo(last);
        break;
      case "Enter":
        if (!open || !active) return;
        event.preventDefault();
        select(active);
        break;
      case "Escape":
        if (!open && query === null) return;
        event.preventDefault();
        setOpen(false);
        setActiveIndex(-1);
        setQuery(null);
        break;
      case "Tab":
        if (open || query !== null) close();
        break;
    }
  }

  const announcement = !open
    ? ""
    : ordered.length === 0
      ? emptyText
      : `${ordered.length} ${ordered.length === 1 ? "option" : "options"} available`;

  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={active ? optionId(active) : undefined}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query ?? selected?.label ?? ""}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onClick={() => {
            if (!open) openList();
          }}
          onKeyDown={onKeyDown}
          onBlur={close}
          className="block w-full rounded-xl border border-line-strong bg-bg py-3 pr-11 pl-4 text-ink transition-colors placeholder:text-muted hover:border-brand focus:border-brand aria-[invalid=true]:border-brand-2"
        />
        <ChevronDown
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
        <div
          hidden={!open}
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-xl border border-line-strong bg-bg p-1 shadow-[0_16px_40px_-12px_var(--color-glow-brand)]"
        >
          <div id={listboxId} role="listbox" aria-label={label}>
            {groups.map(({ group, options: groupItems }) => {
              const items = groupItems.map((option) => {
                const isActive = active?.value === option.value;
                const isSelected = option.value === value;
                return (
                  <div
                    key={option.value}
                    id={optionId(option)}
                    role="option"
                    aria-selected={isSelected}
                    // Keep focus in the input while clicking (blur would close the list first).
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => select(option)}
                    onMouseMove={() => {
                      if (!isActive) setActiveIndex(ordered.indexOf(option));
                    }}
                    className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${
                      isActive ? "bg-surface-2 text-ink outline-2 outline-brand-2 -outline-offset-2" : "text-ink"
                    }`}
                  >
                    {option.label}
                    {isSelected ? <Check aria-hidden="true" className="size-4 shrink-0 text-brand" /> : null}
                  </div>
                );
              });
              if (!group) return <Fragment key="ungrouped">{items}</Fragment>;
              const groupId = `${id}-group-${group.replace(/\W+/g, "-").toLowerCase()}`;
              return (
                <div key={group} role="group" aria-labelledby={groupId}>
                  <div id={groupId} role="presentation" className="eyebrow px-3 pt-3 pb-1 text-[0.6875rem] text-muted">
                    {group}
                  </div>
                  {items}
                </div>
              );
            })}
          </div>
          {ordered.length === 0 ? <p className="px-3 py-3 text-sm text-muted">{emptyText}</p> : null}
        </div>
      </div>
      <input type="hidden" name={name} value={value} />
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
      {error ? (
        <p id={errorId} className="mt-2 flex items-start gap-1.5 text-sm text-ink">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-2" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
