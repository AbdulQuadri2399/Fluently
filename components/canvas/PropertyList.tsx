import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Label and value pairs about one thing (04 section 3): a card's type, stage, status, strength in
 * the side panel. Labels muted in a fixed 110 px column; values wrap. A description list, so screen
 * readers pair each label with its value. Uses only its own tokens; see PropertyList.meta.ts.
 */
export function PropertyList({
  items,
  className,
}: {
  items: [label: string, value: ReactNode][];
  className?: string;
}) {
  return (
    <dl className={cn("grid grid-cols-[110px_1fr] gap-x-4 gap-y-2.5 text-small", className)}>
      {items.map(([k, val]) => (
        <div key={k} className="contents">
          <dt className="text-(color:--property-list-muted)">{k}</dt>
          <dd className="min-w-0 break-words text-(color:--property-list-ink)">{val}</dd>
        </div>
      ))}
    </dl>
  );
}
