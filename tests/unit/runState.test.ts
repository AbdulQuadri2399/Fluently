import { describe, expect, it } from "vitest";
import { runState } from "@/lib/canvas/runState";

// DS13: the status circle's four states, from what a card stores.
const n = (over: Partial<Parameters<typeof runState>[0]> = {}) => ({
  type: "theme",
  status: "ok",
  stale: false,
  provenance: "ai",
  data: {},
  ...over,
});

describe("runState", () => {
  it("an AI card that has run is up to date", () => {
    expect(runState(n())).toEqual({ state: "done" });
  });
  it("a running card is running, even if out of date", () => {
    expect(runState(n({ status: "running", stale: true }))).toEqual({ state: "running" });
    expect(runState(n({ type: "ethics" }), true)).toEqual({ state: "running" });
  });
  it("out of date: something it's built from changed, or you edited it", () => {
    expect(runState(n({ stale: true }))).toEqual({ state: "stale", reason: "upstream" });
    expect(runState(n({ provenance: "ai_edited" }))).toEqual({ state: "stale", reason: "edited" });
  });
  it("a card you added by hand hasn't run yet; objectives count as up to date once approved", () => {
    expect(runState(n({ provenance: "human" }))).toEqual({ state: "new" });
    expect(runState(n({ type: "objective", provenance: "human" }))).toEqual({ state: "done" });
  });
  it("an email is new until its quick audit is done", () => {
    expect(runState(n({ type: "email", provenance: "human" }))).toEqual({ state: "new" });
    expect(runState(n({ type: "email", data: { auditStatus: "running" } }))).toEqual({
      state: "running",
    });
    expect(runState(n({ type: "email", data: { auditStatus: "done" } }))).toEqual({
      state: "done",
    });
  });
  it("a failed card gets no circle; it keeps its Failed label", () => {
    expect(runState(n({ status: "failed" }))).toBeNull();
  });
});
