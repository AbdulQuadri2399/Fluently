import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        // Only its own tokens (--text-area-*, textarea.tokens.json); see textarea.meta.ts.
        "min-h-(--text-area-min-height) w-full rounded-(--text-area-radius) border border-(color:--text-area-border) bg-(--text-area-bg) px-(--text-area-padding-x) py-(--text-area-padding-y) text-(length:--text-area-font-size) text-(color:--text-area-fg) placeholder:text-(color:--text-area-placeholder)",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--text-area-focus-ring) aria-invalid:border-(color:--text-area-border-invalid)",
        className,
      )}
      {...props}
    />
  );
}
