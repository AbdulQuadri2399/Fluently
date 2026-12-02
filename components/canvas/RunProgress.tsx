"use client";

import { useEffect, useState } from "react";
import { StatusCircle } from "@/components/ui/status-circle";
import type { RunActivity } from "@/lib/canvas/service";
import { canvasCopy as c } from "./copy";

type Step = {
  key: string;
  name: string;
  state: "running" | "done" | "failed";
  found: number | null;
  kept: number | null;
  startedAt: string;
  endedAt: string | null;
};

const STEP_EVENTS = new Set(["started", "found", "kept", "done", "failed"]);

/** Steps of a run, in the order they started, from its activity events. */
export function runSteps(events: RunActivity["events"]): Step[] {
  const steps = new Map<string, Step>();
  for (const e of events) {
    if (!e.step || !STEP_EVENTS.has(e.kind)) continue;
    const s =
      steps.get(e.step) ??
      ({
        key: e.step,
        name: c.researchSteps[e.step] ?? e.step,
        state: "running",
        found: null,
        kept: null,
        startedAt: e.at,
        endedAt: null,
      } satisfies Step);
    if (e.kind === "found") s.found = e.count;
    if (e.kind === "kept") s.kept = e.count;
    if (e.kind === "done") Object.assign(s, { state: "done", endedAt: e.at });
    if (e.kind === "failed") Object.assign(s, { state: "failed", endedAt: e.at });
    steps.set(e.step, s);
  }
  return [...steps.values()];
}

function clock(from: string, to: number) {
  const s = Math.max(0, Math.floor((to - new Date(from).getTime()) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Run progress (DS14): one row per step with its status circle (turning while running, a tick when
 * done; failed steps say so in words and show no circle, DS17), what it found and kept, and how
 * long it took (counting up while it runs). Used in "See what it's doing" for research runs.
 * Uses only its own tokens; see RunProgress.meta.ts.
 */
export function RunProgress({ events, live }: { events: RunActivity["events"]; live: boolean }) {
  const steps = runSteps(events);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [live]);
  if (!steps.length) return null;
  return (
    <ol aria-label={c.activity.steps} className="grid gap-0">
      {steps.map((s) => (
        <li
          key={s.key}
          data-state={s.state}
          aria-current={s.state === "running" ? "step" : undefined}
          className="grid grid-cols-[16px_1fr_auto] items-start gap-x-3 border-b border-(color:--run-progress-border) py-2.5 last:border-b-0"
        >
          <span className="pt-0.5">
            {s.state === "failed" ? null : (
              <StatusCircle
                state={s.state === "done" ? "done" : "running"}
                label={c.runState[s.state === "done" ? "done" : "running"]}
              />
            )}
          </span>
          <span className="grid gap-0.5">
            <span className="text-small font-medium text-(color:--run-progress-ink)">{s.name}</span>
            {s.state === "failed" ? (
              <span className="text-caption text-(color:--run-progress-bad)">
                {c.activity.events.failed(s.name)}
              </span>
            ) : s.found !== null || s.kept !== null ? (
              <span className="text-caption text-(color:--run-progress-muted)">
                {c.activity.counts(s.found, s.kept)}
              </span>
            ) : null}
          </span>
          <span className="font-mono text-caption tabular-nums text-(color:--run-progress-muted)">
            {s.endedAt
              ? c.activity.took(clock(s.startedAt, new Date(s.endedAt).getTime()))
              : clock(s.startedAt, now)}
          </span>
        </li>
      ))}
    </ol>
  );
}
