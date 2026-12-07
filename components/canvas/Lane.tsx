import {
  ArrowsInLineVerticalIcon,
  ArrowsOutLineVerticalIcon,
  PlusIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type LaneTone = "objective" | "finding" | "friction" | "theme" | "opportunity" | "neutral";
/** DS30: the type colour moves from every card to its lane header and dividers. */
const TONE: Record<LaneTone, string> = {
  objective: "text-(color:--lane-type-objective)",
  finding: "text-(color:--lane-type-finding)",
  friction: "text-(color:--lane-type-friction)",
  theme: "text-(color:--lane-type-theme)",
  opportunity: "text-(color:--lane-type-opportunity)",
  neutral: "text-(color:--lane-muted)",
};

/**
 * One stage of the tree (04 section 7). LaneHeader is pinned above the canvas: the lane name, then
 * its card count in a small outlined badge, then an add (+) button. Stages aren't numbered: the
 * left-to-right order already shows the sequence (DS27). LaneBody is the pale column the cards sit
 * in. Uses only its own tokens; see Lane.meta.ts.
 */
export function LaneHeader({
  icon,
  tone = "neutral",
  name,
  count,
  countLabel,
  addLabel,
  onAdd,
  style,
  toggleAll,
  soon,
}: {
  /** The lane's type icon (DS30), in its colour. */
  icon?: ReactNode;
  tone?: LaneTone;
  name: string;
  count: number;
  /** Spoken count, e.g. "4 cards" (copy.laneCount). */
  countLabel: string;
  addLabel: string;
  onAdd?: () => void;
  style?: CSSProperties;
  /** Open or close every card in the lane that can open (DS31); absent when none can. */
  toggleAll?: { allOpen: boolean; label: string; onToggle: () => void };
  /** Phase 1: the lane isn't built yet; shows this hint (e.g. "Coming soon") instead of + (AC33.4). */
  soon?: string;
}) {
  return (
    <div
      className="absolute top-0 flex h-11 items-center gap-1.5 px-4 text-[13px] font-medium tracking-[0.05em] text-(color:--lane-muted) [font-variant-caps:all-small-caps]"
      style={style}
    >
      {icon ? (
        <span aria-hidden="true" className={cn("shrink-0 [&_svg]:size-3.5", TONE[tone])}>
          {icon}
        </span>
      ) : null}
      <span className="truncate">{name}</span>
      {count > 0 ? (
        <>
          <span
            aria-hidden="true"
            className="ml-1 grid h-5 min-w-5 shrink-0 place-items-center rounded-xs border px-1 font-mono text-[11px] leading-none tabular-nums [font-variant-caps:normal] border-(color:--lane-border) text-(color:--lane-ink)"
          >
            {count}
          </span>
          <span className="sr-only"> {countLabel}</span>
        </>
      ) : null}
      {soon ? (
        <span
          data-testid="lane-soon"
          className="ml-1 shrink-0 rounded-xs border border-dashed border-(color:--lane-border) px-1.5 py-0.5 text-[11px] leading-none tracking-normal [font-variant-caps:normal]"
        >
          {soon}
        </span>
      ) : null}
      <span className="ml-auto" />
      {toggleAll ? (
        <button
          type="button"
          aria-label={toggleAll.label}
          title={toggleAll.label}
          aria-pressed={toggleAll.allOpen}
          onClick={toggleAll.onToggle}
          className="pointer-events-auto grid size-6 shrink-0 place-items-center rounded-xs text-(color:--lane-muted) hover:bg-(--lane-subtle) hover:text-(color:--lane-ink) focus-visible:outline-2 focus-visible:outline-(color:--lane-ink)"
        >
          {toggleAll.allOpen ? (
            <ArrowsInLineVerticalIcon aria-hidden="true" className="size-3.5" />
          ) : (
            <ArrowsOutLineVerticalIcon aria-hidden="true" className="size-3.5" />
          )}
        </button>
      ) : null}
      {soon ? null : (
        <button
          type="button"
          aria-label={addLabel}
          title={addLabel}
          onClick={onAdd}
          className="pointer-events-auto grid size-6 shrink-0 place-items-center rounded-xs text-(color:--lane-muted) hover:bg-(--lane-subtle) hover:text-(color:--lane-ink) focus-visible:outline-2 focus-visible:outline-(color:--lane-ink)"
        >
          <PlusIcon aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/**
 * A dotted divider naming a part of a lane (AC33.7): Research findings, Friction findings, the
 * reports. Carries the part's type icon in its colour and how many cards are in it (DS30), so the
 * cards below don't repeat it.
 */
export function LaneDivider({
  label,
  width,
  icon,
  tone = "neutral",
  count,
}: {
  label: string;
  width: number;
  icon?: ReactNode;
  tone?: LaneTone;
  count?: number;
}) {
  return (
    <div
      role="separator"
      aria-label={count ? `${label}, ${count}` : label}
      className="flex h-6 items-center gap-1.5 text-[12px] font-semibold tracking-[0.05em] text-(color:--lane-muted) [font-variant-caps:all-small-caps]"
      style={{ width }}
    >
      {icon ? (
        <span aria-hidden="true" className={cn("shrink-0 [&_svg]:size-3.5", TONE[tone])}>
          {icon}
        </span>
      ) : null}
      <span aria-hidden="true" className={tone === "neutral" ? undefined : TONE[tone]}>
        {label}
      </span>
      {count ? (
        <span
          aria-hidden="true"
          className="grid h-4 min-w-4 place-items-center rounded-xs border border-(color:--lane-border) px-1 font-mono text-[10px] leading-none tabular-nums text-(color:--lane-ink) [font-variant-caps:normal]"
        >
          {count}
        </span>
      ) : null}
      <span
        aria-hidden="true"
        className="ml-1 flex-1 border-t-[1.5px] border-dashed border-(color:--lane-border)"
      />
    </div>
  );
}

/** The column behind a lane's cards. */
export function LaneBody({ width, height }: { width: number; height: number }) {
  return (
    <div aria-hidden="true" className="rounded-lg bg-(--lane-canvas)" style={{ width, height }} />
  );
}
