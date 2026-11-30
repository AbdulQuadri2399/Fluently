import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        // Only its own tokens (--text-field-*, input.tokens.json); see input.meta.ts.
        "h-(--text-field-height) w-full rounded-(--text-field-radius) border border-(color:--text-field-border) bg-(--text-field-bg) px-(--text-field-padding-x) text-(length:--text-field-font-size) text-(color:--text-field-fg) placeholder:text-(color:--text-field-placeholder)",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--text-field-focus-ring)",
        "aria-invalid:border-(color:--text-field-border-invalid) disabled:opacity-(--text-field-disabled-opacity)",
        className,
      )}
      {...props}
    />
  );
}
