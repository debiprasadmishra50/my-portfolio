import { ChevronDown } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";

type SelectProps = Omit<ComponentPropsWithoutRef<"select">, "multiple" | "size"> & {
  /** Text of the empty, disabled first option; shown muted while nothing is chosen (the field is `required`, so the empty value is `:invalid`). */
  placeholder: string;
  options: readonly { value: string; label: string }[];
};

/**
 * Native single `<select>` styled like the text inputs and the combobox: own chevron inside the field (right padding
 * matches the combobox), theme-token option colours, muted placeholder. Keyboard and popup stay the browser's.
 */
export function Select({ placeholder, options, className = "", ...props }: SelectProps) {
  return (
    <div className={`relative mt-2 ${className}`}>
      <select
        {...props}
        className="block w-full appearance-none rounded-xl border border-line-strong bg-bg py-3 pr-11 pl-4 text-ink transition-colors hover:border-brand focus:border-brand invalid:text-muted aria-[invalid=true]:border-brand-2 [&>option]:bg-bg [&>option]:text-ink"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
      />
    </div>
  );
}
