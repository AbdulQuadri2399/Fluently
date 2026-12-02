import { InfoIcon, WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A message inside a form, dialog or section about what just happened there: an error that stops
 * the person (announced), a warning, or a note. Words always carry the meaning; the icon and colour
 * repeat it. "plain" sits in running text; "boxed" has a pale background for a form-level error.
 * Uses only its own tokens; see inline-alert.meta.ts.
 */
export function InlineAlert({
  tone = "error",
  boxed = false,
  children,
  className,
}: {
  tone?: "error" | "warning" | "info";
  boxed?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const Icon = tone === "info" ? InfoIcon : WarningCircleIcon;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      data-tone={tone}
      className={cn(
        "flex items-start gap-2 text-small",
        tone === "error" && "text-(color:--inline-alert-bad)",
        tone === "warning" && "text-(color:--inline-alert-warn)",
        tone === "info" && "text-(color:--inline-alert-accent)",
        boxed && "rounded-sm px-3 py-2",
        boxed && tone === "error" && "bg-(--inline-alert-bad-bg)",
        boxed && tone === "warning" && "bg-(--inline-alert-warn-bg)",
        boxed && tone === "info" && "bg-(--inline-alert-accent-bg)",
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
