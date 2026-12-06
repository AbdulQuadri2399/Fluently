import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CardBody } from "@/components/canvas/NodeCard";
import { TreeCanvas } from "@/components/canvas/TreeCanvas";
import { canvasCopy as c } from "@/components/canvas/copy";
import type { TreeNode } from "@/lib/canvas/load";

vi.mock("@/hooks/useReducedMotion", () => ({ useReducedMotion: () => false }));

const node = (over: Partial<TreeNode>): TreeNode => ({
  id: crypto.randomUUID(),
  type: "finding",
  stage: "research",
  title: "People speed up when they can see how close they are to finishing.",
  data: {},
  status: "ok",
  stale: false,
  lowSpecificity: false,
  provenance: "ai",
  model: null,
  sortOrder: 10,
  createdAt: "2026-12-05T10:00:00Z",
  stageRunId: null,
  version: 1,
  updatedByName: "",
  confidence: null,
  ...over,
});

const research = node({
  id: "f1",
  data: {
    sources: ["S1", "S4"],
    evidenceKind: "mixed",
    sourceNotes: [
      {
        handle: "S1",
        title: "The goal-gradient hypothesis",
        says: "Effort rises near the end.",
        kind: "quantitative",
      },
      {
        handle: "S4",
        title: "App store reviews",
        says: "People don't know how many steps are left.",
        kind: "qualitative",
      },
    ],
  },
});
const friction = node({
  id: "x1",
  title: "The main button sits below the fold on a phone.",
  sortOrder: 1000,
  confidence: "Med",
  data: {
    origin: "friction",
    emailSubject: "Welcome to Examplebank",
    part: "ctas",
    proofKind: "measured",
    proofText: "The first button starts 640 px down.",
    evidenceKind: "quantitative",
  },
});
const theme = node({
  id: "t1",
  type: "theme",
  title: "Progress isn't visible",
  confidence: "High",
  data: { evidenceKind: "mixed" },
});

const divider = (label: string) =>
  document.querySelector(`[role="separator"][aria-label^="${label}"]`);

describe("Findings lane (AC33.7 to AC33.9, DS28)", () => {
  it("is called Findings, splits into research and friction parts, and ends Themes with the report card", () => {
    render(
      <div style={{ width: 1400, height: 900 }}>
        <TreeCanvas
          nodes={[research, friction, theme]}
          edges={[]}
          running={false}
          selectedId={null}
          onSelect={() => undefined}
          reportHref="/projects/p1/report"
        />
      </div>,
    );
    expect(within(screen.getByTestId("lane-strip")).getByText("Findings")).toBeInTheDocument();
    expect(divider(c.dividers.research)).not.toBeNull();
    // DS30: the divider says what the cards are and how many; each card carries only its number.
    expect(divider(c.dividers.research)).toHaveAttribute("aria-label", `${c.dividers.research}, 1`);
    const refs = [...document.querySelectorAll('[data-testid="card-ref"]')].map(
      (e) => e.textContent,
    );
    expect(refs).toEqual(expect.arrayContaining(["Finding F1", "Friction X1", "Theme T1"]));
    expect(document.querySelectorAll('[data-testid="card-type"]')).toHaveLength(0);
    expect(divider(c.dividers.friction)).not.toBeNull();
    expect(divider(c.dividers.report)).not.toBeNull();
    const report = screen.getByTestId("report-card");
    expect(report).toHaveTextContent(c.reportCard.summary(1, 2));
    expect(within(report).getByText(c.reportCard.open)).toHaveAttribute(
      "href",
      "/projects/p1/report",
    );
  });

  it("no report card before there are themes", () => {
    render(
      <div style={{ width: 1400, height: 900 }}>
        <TreeCanvas
          nodes={[research]}
          edges={[]}
          running={false}
          selectedId={null}
          onSelect={() => undefined}
          reportHref="/r"
        />
      </div>,
    );
    expect(screen.queryByTestId("report-card")).toBeNull();
  });

  it("a research finding shows its type, evidence kind, and expands to what each source says", () => {
    const { rerender } = render(
      <CardBody node={research} running={false} onToggle={() => undefined} />,
    );
    expect(screen.getByTestId("card-type")).toHaveTextContent("Finding");
    expect(screen.getByText(c.evidenceKind.mixed).closest("[data-kind]")).toHaveAttribute(
      "data-kind",
      "mixed",
    );
    rerender(<CardBody node={research} running={false} expanded onToggle={() => undefined} />);
    expect(screen.getByText("The goal-gradient hypothesis")).toBeInTheDocument();
    expect(screen.getByText("People don't know how many steps are left.")).toBeInTheDocument();
  });

  it("a friction finding says Friction, its email and part, strength bars, and expands to its proof", () => {
    const { rerender } = render(
      <CardBody node={friction} running={false} onToggle={() => undefined} />,
    );
    expect(screen.getByTestId("card-type")).toHaveTextContent(c.frictionLabel);
    expect(screen.getByText(/Welcome to Examplebank · Buttons · Measured/)).toBeInTheDocument();
    expect(screen.getByText("Med strength").closest("[data-bars]")).toHaveAttribute(
      "data-bars",
      "2",
    );
    expect(screen.getByText(c.evidenceKind.quantitative)).toBeInTheDocument();
    rerender(<CardBody node={friction} running={false} expanded onToggle={() => undefined} />);
    expect(screen.getByText(/The first button starts 640 px down/)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button")[0]!);
  });
});
