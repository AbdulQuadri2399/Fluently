import { WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * What a list or page shows when there's nothing in it (04 section 3): plain words and at most one
 * action. "first-use" has a title and explanation; "no-results" a line and a way back; "error" says
 * what failed (announced) and offers to try again. Uses only its own tokens; see empty-state.meta.ts.
 */
export function EmptyState({
  kind = "first-use",
  title,
  children,
  action,
  className,
}: {
  kind?: "first-use" | "no-results" | "error";
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={kind === "error" ? "alert" : undefined}
      data-kind={kind}
      className={cn(
        "grid justify-items-start gap-3",
        kind === "first-use" ? "max-w-[440px] py-16" : "py-12",
        className,
      )}
    >
      {title ? <h2 className="text-panel font-semibold tracking-tight">{title}</h2> : null}
      <p
        className={cn(
          "text-body",
          kind === "first-use" && "text-(color:--empty-state-muted)",
          kind === "error" && "flex items-center gap-2 text-(color:--empty-state-bad)",
        )}
      >
        {kind === "error" ? <WarningCircleIcon aria-hidden="true" className="size-4" /> : null}
        {children}
      </p>
      {action ? <div className={kind === "first-use" ? "mt-2" : undefined}>{action}</div> : null}
    </div>
  );
}
