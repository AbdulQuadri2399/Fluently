import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Two badge kinds (03b section 6, the user's note T5):
 * - status: fully rounded, icon + words, a solid fill with white text (DS28: no pastels)
 * - type: 4 px corners, no icon, neutral (Behavioural, Business, Progress feedback)
 * Meaning is always carried by the words, never colour alone.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap text-caption font-medium [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      kind: {
        status: "rounded-full py-px pr-2 pl-1.5",
        type: "rounded-xs bg-(--badge-canvas) px-1.5 py-px text-(color:--badge-ink)",
      },
      tone: {
        neutral: "",
        ok: "bg-(--badge-ok) text-(color:--badge-on-status)",
        warn: "bg-(--badge-warn) text-(color:--badge-on-status)",
        bad: "bg-(--badge-bad) text-(color:--badge-on-status)",
        info: "bg-(--badge-accent) text-(color:--badge-on-status)",
      },
    },
    compoundVariants: [
      {
        kind: "status",
        tone: "neutral",
        className: "bg-(--badge-canvas) text-(color:--badge-ink)",
      },
    ],
    defaultVariants: { kind: "type", tone: "neutral" },
  },
);

export function Badge({
  className,
  kind,
  tone,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ kind, tone }), className)} {...props} />;
}
