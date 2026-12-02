import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Pick one value from a list in a form (04 section 2): the browser's own select, styled like Text
 * field (same height, or 32 px with size="sm" in dense rows, border at 3:1, focus ring), so it works with every keyboard and screen reader.
 * Uses only its own tokens; see select.meta.ts.
 */
export function Select({
  className,
  size = "default",
  children,
  ...props
}: Omit<ComponentProps<"select">, "size"> & { size?: "default" | "sm" }) {
  return (
    <span className={cn("relative inline-flex w-full", className)}>
      <select
        className={cn(
          size === "sm" ? "h-8" : "h-9",
          "w-full appearance-none rounded-sm border border-(color:--select-field) bg-(--select-surface) pr-8 pl-3 text-small text-(color:--select-ink)",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--select-ink)",
          "aria-invalid:border-(color:--select-bad) disabled:opacity-40",
        )}
        {...props}
      >
        {children}
      </select>
      <CaretDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-(color:--select-muted)"
      />
    </span>
  );
}
