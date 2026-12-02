import { InfoIcon, WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A full-width notice at the top of a page or area about the situation, not a single field (no
 * toolkit yet, AI budget nearly used). Icon, words, and at most one action on the right. Uses
 * only its own tokens; see banner.meta.ts.
 */
export function Banner({
  tone = "info",
  children,
  action,
  className,
}: {
  tone?: "info" | "warning";
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const Icon = tone === "warning" ? WarningCircleIcon : InfoIcon;
  return (
    <div
      role="status"
      data-tone={tone}
      className={cn(
        "flex items-center gap-4 rounded-md border border-(color:--banner-border) px-4 py-3 text-small",
        tone === "warning"
          ? "bg-(--banner-warn-bg) text-(color:--banner-warn)"
          : "bg-(--banner-accent-bg) text-(color:--banner-accent)",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <div className="flex-1">{children}</div>
      {action}
    </div>
  );
}
