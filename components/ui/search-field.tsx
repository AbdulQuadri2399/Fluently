import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * A search box (04 section 2): magnifying glass, the field, and an optional shortcut hint on the
 * right. Filters as people type; Esc clears. Needs a label (visible or aria-label).
 * Uses only its own tokens; see search-field.meta.ts.
 */
export function SearchField({
  className,
  shortcut,
  ...props
}: Omit<ComponentProps<"input">, "type"> & { shortcut?: string }) {
  return (
    <span
      className={cn(
        "flex h-9 items-center gap-2 rounded-sm border border-(color:--search-field-field) bg-(--search-field-surface) px-2.5 text-(color:--search-field-muted)",
        "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-(color:--search-field-ink)",
        className,
      )}
    >
      <MagnifyingGlassIcon aria-hidden="true" className="size-4 shrink-0" />
      <input
        type="search"
        className="h-full min-w-0 flex-1 bg-transparent text-small text-(color:--search-field-ink) outline-none placeholder:text-(color:--search-field-muted)"
        onKeyDown={(e) => {
          if (e.key === "Escape" && e.currentTarget.value) {
            e.currentTarget.value = "";
            e.currentTarget.dispatchEvent(new Event("input", { bubbles: true }));
          }
        }}
        {...props}
      />
      {shortcut ? (
        <kbd className="rounded-xs border border-(color:--search-field-border) px-1 font-mono text-caption">
          {shortcut}
        </kbd>
      ) : null}
    </span>
  );
}
