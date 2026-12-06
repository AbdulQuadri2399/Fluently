"use client";

import { LANES, laneOf } from "@/lib/canvas/layout";
import type { TreeNode } from "@/lib/canvas/load";
import { cardView } from "@/lib/canvas/card";
import { cardRefs } from "@/lib/canvas/refs";
import { canvasCopy as c, laneNames } from "./copy";

/**
 * Accessible alternative to the canvas (NFR3, AC22.4): every card as a list item, under lane
 * headings with a card count badge (DS27). Uses only its own tokens.
 */
export function ListView({
  nodes,
  running,
  selectedId,
  onSelect,
}: {
  nodes: TreeNode[];
  running: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const refs = cardRefs(nodes);
  return (
    <div className="mx-auto grid w-full max-w-[880px] gap-8 overflow-y-auto px-14 py-11">
      {LANES.map((lane) => {
        const items = nodes
          .filter((n) => laneOf(n.type) === lane)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        if (!items.length) return null;
        return (
          <section key={lane} aria-labelledby={`list-${lane}`} className="grid gap-2">
            <h2
              id={`list-${lane}`}
              className="flex items-center gap-1.5 text-[13px] font-medium tracking-[0.05em] text-(color:--list-view-muted) [font-variant-caps:all-small-caps]"
            >
              {laneNames[lane]}
              <span
                aria-hidden="true"
                className="ml-1 grid h-5 min-w-5 shrink-0 place-items-center rounded-xs border px-1 font-mono text-[11px] leading-none tabular-nums [font-variant-caps:normal] border-(color:--list-view-border) text-(color:--list-view-ink)"
              >
                {items.length}
              </span>
              <span className="sr-only"> {c.laneCount(items.length)}</span>
            </h2>
            <ul className="border-t border-(color:--list-view-border)">
              {items.map((n) => {
                const v = cardView(n, running);
                return (
                  <li key={n.id} className="border-b border-(color:--list-view-border)">
                    <button
                      type="button"
                      aria-current={n.id === selectedId || undefined}
                      onClick={() => onSelect(n.id)}
                      className="grid w-full gap-0.5 px-2 py-3 text-left hover:bg-(--list-view-subtle) aria-[current=true]:bg-(--list-view-subtle)"
                    >
                      <span className="text-caption text-(color:--list-view-muted)">
                        {refs.get(n.id) ? (
                          <span className="font-semibold">{refs.get(n.id)} · </span>
                        ) : null}
                        {v.typeLabel}
                      </span>
                      <span className="text-small font-medium">{v.title}</span>
                      <span className="text-caption text-(color:--list-view-muted)">
                        {v.status}
                        {v.markers.map((m) => ` · ${m.label}`).join("")}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
