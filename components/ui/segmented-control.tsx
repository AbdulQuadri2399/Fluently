"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Two to four mutually exclusive views of the same content side by side (Canvas / List). The chosen
 * one sits raised on a white chip. Each option is a toggle button (aria-pressed), so it reads as
 * "pressed". Switching content doesn't animate (DS20). Uses only its own tokens.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md bg-(--segmented-control-canvas) p-0.5",
        className,
      )}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex h-8 items-center gap-1.5 rounded-sm px-2.5 text-small text-(color:--segmented-control-muted) [&_svg]:size-4 hover:text-(color:--segmented-control-ink)",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--segmented-control-ink)",
            "aria-pressed:bg-(--segmented-control-surface) aria-pressed:text-(color:--segmented-control-ink) aria-pressed:shadow-(--segmented-control-shadow-float)",
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
