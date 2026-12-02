import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A small preview card that appears above its trigger (04 section 6; DS19 citation preview): after
 * a 300 ms wait on hover, at once on keyboard focus, rising 4 px over 150 ms. Pure CSS, so it costs
 * nothing per use. Its content is a preview only (aria-hidden): the trigger's own name must say the
 * same. Uses only its own tokens; see hover-card.meta.ts.
 */
export function HoverCard({
  trigger,
  children,
  className,
}: {
  trigger: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className="group relative">
      {trigger}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-20 grid w-64 -translate-x-1/2 translate-y-1 gap-0.5 rounded-lg border border-(color:--hover-card-border) bg-(--hover-card-surface) px-3 py-2 text-left font-sans text-caption font-normal text-(color:--hover-card-ink) opacity-0 shadow-(--hover-card-shadow-float)",
          "transition-[opacity,translate] duration-(--hover-card-enter) ease-(--hover-card-ease) group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-(--hover-card-delay) group-focus-within:delay-0 motion-reduce:translate-y-0",
          className,
        )}
      >
        {children}
      </span>
    </span>
  );
}

/** A second, muted line in a hover card (the source's kind, authors and year). */
export function HoverCardDetail({ children }: { children: ReactNode }) {
  return <span className="text-(color:--hover-card-muted)">{children}</span>;
}
