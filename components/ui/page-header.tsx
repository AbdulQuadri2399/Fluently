import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The top of a page (04 section 5): the title, an optional line of facts under it, and the page's
 * actions on the right (primary last). One per page; the title is the page's only h1.
 * Uses only its own tokens; see page-header.meta.ts.
 */
export function PageHeader({
  title,
  meta,
  actions,
  className,
}: {
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="grid min-w-0 gap-1">
        <h1 className="font-reading text-page font-medium tracking-[-0.02em] text-(color:--page-header-ink)">
          {title}
        </h1>
        {meta ? <p className="text-small text-(color:--page-header-muted)">{meta}</p> : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </header>
  );
}
