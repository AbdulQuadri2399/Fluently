import { cn } from "@/lib/utils";

export type StatusCircleState = "new" | "running" | "done" | "stale";

/**
 * Whether a card has run (DS13): empty = not run yet, turning arc = running, filled with a tick = up
 * to date, half-filled = out of date. The shape carries the meaning; only "out of date" adds colour.
 * `label` (and `reason`) come from the screens and wording file (03) and are the spoken name.
 * Uses only its own tokens (status-circle.tokens.json); see status-circle.meta.ts.
 */
export function StatusCircle({
  state,
  label,
  reason,
  className,
}: {
  state: StatusCircleState;
  label: string;
  reason?: string;
  className?: string;
}) {
  const name = reason ? `${label}. ${reason}` : label;
  return (
    <svg
      viewBox="0 0 16 16"
      role="img"
      aria-label={name}
      data-state={state}
      className={cn(
        "size-(--status-circle-size) shrink-0",
        state === "running" &&
          "animate-[spin_var(--status-circle-spin)_var(--status-circle-spin-ease)_infinite] motion-reduce:animate-none",
        className,
      )}
    >
      <title>{name}</title>
      {state === "new" ? (
        <circle
          cx="8"
          cy="8"
          r="6.6"
          fill="none"
          stroke="var(--status-circle-new)"
          strokeWidth="1.4"
        />
      ) : null}
      {state === "running" ? (
        <>
          <circle
            cx="8"
            cy="8"
            r="6.4"
            fill="none"
            stroke="var(--status-circle-running-track)"
            strokeWidth="1.6"
          />
          <path
            d="M8 1.6 A6.4 6.4 0 0 1 14.4 8"
            fill="none"
            stroke="var(--status-circle-running-arc)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      ) : null}
      {state === "done" ? (
        <>
          <circle cx="8" cy="8" r="7" fill="var(--status-circle-done-fill)" />
          <path
            d="M4.8 8.2 L7.1 10.4 L11.4 5.8"
            fill="none"
            stroke="var(--status-circle-done-tick)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}
      {state === "stale" ? (
        <>
          <circle
            cx="8"
            cy="8"
            r="6.6"
            fill="none"
            stroke="var(--status-circle-stale)"
            strokeWidth="1.4"
          />
          <path d="M8 3.4 A4.6 4.6 0 0 0 8 12.6 Z" fill="var(--status-circle-stale)" />
        </>
      ) : null}
    </svg>
  );
}
