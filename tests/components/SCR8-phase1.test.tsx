import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { barState, CheckpointBar } from "@/components/canvas/CheckpointBar";
import { canvasCopy as c } from "@/components/canvas/copy";
import { LaneHeader } from "@/components/canvas/Lane";
import type { RunInfo, TreeNode } from "@/lib/canvas/load";
import { PHASE1_SOON } from "@/lib/canvas/layout";

// P1.10 (AC33.4): phase 1 stops at the reports and themes. After research the decision panel
// points to the Audit report instead of choosing opportunities, and the later lanes say
// "Coming soon" with no add button.
const run = (status: string): RunInfo => ({
  id: "r1",
  stage: "research",
  status,
  steps: [{ key: "web", status: status === "partial" ? "failed" : "done" }],
  startedAt: new Date().toISOString(),
  finishedAt: null,
});
const nodes = [
  { type: "ethics", status: "ok" },
  { type: "opportunity", status: "ok" },
] as TreeNode[];
const base = {
  intakeApproved: true,
  currentStage: "research",
  hasToolkit: true,
  isAdmin: false,
  nodes,
};

describe("SCR8 phase 1: reports and themes only", () => {
  it("after research, phase 1 goes to the Audit report; other projects still choose", () => {
    expect(barState({ ...base, latestRun: run("succeeded"), phase1: true })).toMatchObject({
      kind: "reportNext",
      partial: false,
    });
    expect(barState({ ...base, latestRun: run("partial"), phase1: true })).toMatchObject({
      kind: "reportNext",
      partial: true,
    });
    expect(barState({ ...base, latestRun: run("succeeded") }).kind).toBe("choose");
  });

  it("the panel says what's next and links to the Audit report", () => {
    render(
      <CheckpointBar
        projectId="p1"
        state={{ kind: "reportNext", run: run("succeeded"), partial: false }}
        onStart={vi.fn(async () => undefined)}
        onCancel={vi.fn(async () => undefined)}
      />,
    );
    expect(screen.getByText(c.checkpoint.reportNext)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: c.checkpoint.openAuditReport })).toHaveAttribute(
      "href",
      "/projects/p1/report",
    );
    expect(screen.queryByText(c.checkpoint.chooseOpportunities)).toBeNull();
  });

  it("a coming-soon lane shows the hint and no add button", () => {
    expect(PHASE1_SOON).toEqual(["opportunities", "solutions", "wireframes", "tests"]);
    render(
      <LaneHeader
        name="Opportunities"
        count={0}
        countLabel="0 cards"
        addLabel="Add a card to Opportunities"
        soon={c.comingSoon}
      />,
    );
    expect(screen.getByTestId("lane-soon")).toHaveTextContent("Coming soon");
    expect(screen.queryByRole("button", { name: "Add a card to Opportunities" })).toBeNull();
  });
});
