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
    // DS31: closed, only the title; the summary line and tags come with opening it.
    expect(screen.queryByText(c.evidenceKind.mixed)).not.toBeInTheDocument();
    expect(screen.queryByTestId("card-status")).not.toBeInTheDocument();
    expect(screen.getByTestId("card-opener")).toHaveTextContent(c.opener.finding(2));
    rerender(<CardBody node={research} running={false} expanded onToggle={() => undefined} />);
    expect(screen.getByText(c.evidenceKind.mixed).closest("[data-kind]")).toHaveAttribute(
      "data-kind",
      "mixed",
    );
    expect(screen.getByText("The goal-gradient hypothesis")).toBeInTheDocument();
    expect(screen.getByText("People don't know how many steps are left.")).toBeInTheDocument();
  });

  it("a friction finding says Friction, its email and part, strength bars, and expands to its proof", () => {
    const { rerender } = render(
      <CardBody node={friction} running={false} onToggle={() => undefined} />,
    );
    expect(screen.getByTestId("card-type")).toHaveTextContent(c.frictionLabel);
    expect(screen.getByTestId("card-opener")).toHaveTextContent(c.opener.friction);
    rerender(<CardBody node={friction} running={false} expanded onToggle={() => undefined} />);
    expect(screen.getByText(/Welcome to Examplebank · Buttons · Measured/)).toBeInTheDocument();
    expect(screen.getByText("Med strength").closest("[data-bars]")).toHaveAttribute(
      "data-bars",
      "2",
    );
    expect(screen.getByText(c.evidenceKind.quantitative)).toBeInTheDocument();
    expect(screen.getByText(/The first button starts 640 px down/)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button")[0]!);
  });
});

describe("Opening cards (DS31)", () => {
  const t = node({
    id: "t1",
    type: "theme",
    title: "Progress you can see keeps people going",
    data: { summary: "Visible progress lifts completion.", confidenceReason: "med_two_agree" },
    confidence: "Med",
  });

  it("a closed theme shows only its title; opening it shows what it's built from and why", () => {
    const { rerender } = render(
      <CardBody node={t} running={false} links={["F1", "X2"]} onToggle={() => undefined} />,
    );
    expect(screen.queryByText("Visible progress lifts completion.")).not.toBeInTheDocument();
    expect(screen.queryByText("Med strength")).not.toBeInTheDocument();
    const opener = screen.getByTestId("card-opener");
    expect(opener).toHaveTextContent(c.opener.theme(2));
    expect(opener).toHaveAttribute("aria-expanded", "false");
    rerender(
      <CardBody
        node={t}
        running={false}
        links={["F1", "X2"]}
        expanded
        onToggle={() => undefined}
      />,
    );
    expect(screen.getByText("Visible progress lifts completion.")).toBeInTheDocument();
    expect(screen.getByText("Med strength")).toBeInTheDocument();
    expect(screen.getAllByTestId("card-link").map((e) => e.textContent)).toEqual(["F1", "X2"]);
    expect(screen.getByText(c.opened.whyStrength)).toBeInTheDocument();
    expect(screen.getByText(c.labels.confidenceReason.med_two_agree!)).toBeInTheDocument();
    expect(screen.getByTestId("card-opener")).toHaveTextContent(c.opener.hide);
  });

  it("a card with nothing hidden has no opener", () => {
    render(
      <CardBody
        node={node({
          type: "objective",
          stage: "intake",
          title: "Primary",
          data: { text: "Grow sign-ups" },
        })}
        running={false}
        onToggle={() => undefined}
      />,
    );
    expect(screen.queryByTestId("card-opener")).not.toBeInTheDocument();
  });

  it("the lane header opens and closes every card in the lane, with the links filled in", () => {
    render(
      <div style={{ width: 1400, height: 900 }}>
        <TreeCanvas
          nodes={[research, t]}
          edges={[{ id: "e1", from: research.id, to: "t1" }]}
          running={false}
          selectedId={null}
          onSelect={() => undefined}
        />
      </div>,
    );
    const strip = screen.getByTestId("lane-strip");
    const card = screen.getByTestId("card-t1");
    expect(within(card).getByTestId("card-opener")).toHaveTextContent(c.opener.theme(1));
    fireEvent.click(within(strip).getByRole("button", { name: c.expandAll("Themes") }));
    expect(within(card).getByTestId("card-link")).toHaveTextContent("F1");
    fireEvent.click(within(strip).getByRole("button", { name: c.collapseAll("Themes") }));
    expect(within(card).queryByTestId("card-link")).not.toBeInTheDocument();
  });

  it("the card number explains itself on hover", () => {
    expect(c.refTip("F3")).toBe("F3: research finding 3");
    expect(c.refTip("X2")).toBe("X2: friction finding 2");
  });
});

describe("Objective cards (DS32)", () => {
  it("say which objective in the label and don't repeat it underneath", () => {
    render(
      <CardBody
        node={node({
          type: "objective",
          stage: "intake",
          title: "Business objective",
          data: { text: "Raise completed ID checks by 15%" },
        })}
        running={false}
      />,
    );
    expect(screen.getByTestId("card-type")).toHaveTextContent("Business objective");
    expect(screen.getByText("Raise completed ID checks by 15%")).toBeInTheDocument();
    expect(screen.queryByTestId("card-status")).not.toBeInTheDocument();
    expect(screen.getAllByText(/Business objective/)).toHaveLength(1);
  });
});
