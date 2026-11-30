import type { TreeNode } from "./load";

// The status circle on each card (DS13, specs/design-system/decisions.md): whether a card has run,
// is running, is new, or is out of date. Worked out from what the card already stores.
export type RunState = "new" | "running" | "done" | "stale";
export type StaleReason = "edited" | "upstream";

/** Cards nobody "runs" (written or approved by a person) count as up to date once they exist. */
const PERSON_MADE = new Set(["objective", "ethics", "override", "email"]);

export function runState(
  n: Pick<TreeNode, "type" | "status" | "stale" | "provenance" | "data">,
  running = false,
): { state: RunState; reason?: StaleReason } | null {
  if (n.status === "failed") return null; // keeps its own "Failed" label
  if (n.status === "running" || (running && n.type === "ethics")) return { state: "running" };
  if (n.stale) return { state: "stale", reason: "upstream" };
  if (n.provenance === "ai_edited") return { state: "stale", reason: "edited" };
  if (n.type === "email") {
    const audit = (n.data as { auditStatus?: string }).auditStatus;
    return { state: audit === "done" ? "done" : audit === "running" ? "running" : "new" };
  }
  if (n.provenance === "human" && !PERSON_MADE.has(n.type)) return { state: "new" };
  return { state: "done" };
}
