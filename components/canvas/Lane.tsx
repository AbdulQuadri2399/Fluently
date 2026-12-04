import { PlusIcon } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";

/**
 * One stage of the tree (04 section 7). LaneHeader is pinned above the canvas and numbered so the
 * stage reads without colour (DS12): "3 Themes · 4", then an add (+) button. LaneBody is the pale
 * column the cards sit in. Uses only its own tokens; see Lane.meta.ts.
 */
export function LaneHeader({
  number,
  name,
  count,
  countLabel,
  addLabel,
  onAdd,
  style,
}: {
  number: number;
  name: string;
  count: number;
  /** Spoken count, e.g. "4 cards" (copy.laneCount). */
  countLabel: string;
  addLabel: string;
  onAdd?: () => void;
  style?: CSSProperties;
}) {
  return (
    <div
      data-lane-number={number}
      className="absolute top-0 flex h-11 items-center gap-1.5 px-4 text-[13px] font-medium tracking-[0.05em] text-(color:--lane-muted) [font-variant-caps:all-small-caps]"
      style={style}
    >
      {/* The stage number sits in its own box, set apart from the name, so it isn't read as a count. */}
      <span className="mr-1 grid h-5 min-w-5 shrink-0 place-items-center rounded-xs border px-1 font-mono text-[11px] leading-none tabular-nums [font-variant-caps:normal] border-(color:--lane-border) text-(color:--lane-ink)">
        {number}
      </span>
      <span className="truncate">{name}</span>
      {count > 0 ? (
        <>
          <span aria-hidden="true">·</span>
          <span aria-hidden="true" className="tabular-nums [font-variant-caps:normal]">
            {count}
          </span>
          <span className="sr-only">{countLabel}</span>
        </>
      ) : null}
      <button
        type="button"
        aria-label={addLabel}
        title={addLabel}
        onClick={onAdd}
        className="pointer-events-auto ml-auto grid size-6 shrink-0 place-items-center rounded-xs text-(color:--lane-muted) hover:bg-(--lane-subtle) hover:text-(color:--lane-ink) focus-visible:outline-2 focus-visible:outline-(color:--lane-ink)"
      >
        <PlusIcon aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}

/** The column behind a lane's cards. */
export function LaneBody({ width, height }: { width: number; height: number }) {
  return (
    <div aria-hidden="true" className="rounded-lg bg-(--lane-canvas)" style={{ width, height }} />
  );
}
