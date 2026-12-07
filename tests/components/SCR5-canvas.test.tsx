import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Position, ReactFlowProvider, type EdgeProps } from "@xyflow/react";
import { DashedEdge } from "@/components/canvas/DashedEdge";
import { CardBody } from "@/components/canvas/NodeCard";
import { TreeCanvas } from "@/components/canvas/TreeCanvas";
import { canvasCopy as c } from "@/components/canvas/copy";
import { laneOf, layoutTree } from "@/lib/canvas/layout";
import type { TreeNode } from "@/lib/canvas/load";

const reduced = vi.hoisted(() => ({ value: false }));
vi.mock("@/hooks/useReducedMotion", () => ({ useReducedMotion: () => reduced.value }));

const node = (over: Partial<TreeNode>): TreeNode => ({
  id: crypto.randomUUID(),
  type: "objective",
  stage: "intake",
  title: "Business objective",
  data: { kind: "business", text: "Raise ID checks by 15%" },
  status: "ok",
  stale: false,
  lowSpecificity: false,
  provenance: "human",
  model: null,
  sortOrder: 0,
  createdAt: "2026-11-17T10:00:00Z",
  stageRunId: null,
  version: 1,
  updatedByName: "",
  confidence: null,
  ...over,
});

const tree = (mode: "new" | "optimise") => [
  node({ id: "o1" }),
  node({
    id: "o2",
    sortOrder: 1,
    title: "Behavioural objective",
    data: { kind: "behavioural", text: "Upload ID on day one" },
  }),
  ...(mode === "optimise"
    ? [node({ id: "a1", type: "asset_set", title: "Current assets", data: { count: 3 } })]
    : []),
  node({
    id: "e1",
    type: "ethics",
    stage: "ethics",
    title: "Ethics check passed",
    data: { result: "pass", reasons: [] },
  }),
  node({
    id: "s1",
    type: "source",
    stage: "research",
    title: "Academic papers · 12 found",
    data: {},
  }),
];

function renderCanvas(nodes: TreeNode[]) {
  return render(
    <div style={{ width: 1200, height: 800 }}>
      <TreeCanvas
        nodes={nodes}
        edges={[]}
        running={false}
        selectedId={null}
        onSelect={() => undefined}
      />
    </div>,
  );
}

describe("SCR5 canvas", () => {
  it("nodes placed in correct lane per type", () => {
    const placed = layoutTree(
      tree("optimise").map((n) => ({
        id: n.id,
        type: n.type,
        sortOrder: n.sortOrder,
        createdAt: n.createdAt,
      })),
    );
    expect(Object.fromEntries(placed.map((p) => [p.id, p.lane]))).toEqual({
      o1: "objectives",
      o2: "objectives",
      a1: "objectives",
      e1: "objectives",
      s1: "evidence",
    });
    expect(laneOf("theme")).toBe("themes");
  });

  it("lane strip visible after panning: it lives outside the moving canvas layer", () => {
    renderCanvas(tree("new"));
    const strip = screen.getByTestId("lane-strip");
    for (const name of [
      "Objectives",
      "Findings",
      "Themes",
      "Opportunities",
      "Solutions",
      "Wireframes",
      "Tests",
    ]) {
      expect(within(strip).getByText(name)).toBeInTheDocument();
    }
    expect(strip.closest(".react-flow__viewport")).toBeNull();
  });

  it("Current assets cards only in optimise mode", () => {
    const { unmount } = renderCanvas(tree("new"));
    expect(screen.queryByText("Current assets")).not.toBeInTheDocument();
    unmount();
    renderCanvas(tree("optimise"));
    expect(screen.getByText("Current assets")).toBeInTheDocument();
    expect(screen.getByText("3 assets")).toBeInTheDocument();
  });

  it("each marker renders its text label", () => {
    const cases: [Partial<TreeNode>, string][] = [
      [{ stale: true }, c.markers.stale],
      [{ lowSpecificity: true }, c.markers.lowSpecificity],
      [{ status: "failed" }, c.markers.failed],
      [{ type: "recommendation", status: "flagged" }, c.markers.flagged],
      [{ type: "recommendation", status: "overridden" }, c.markers.overridden],
      [{ status: "running" }, c.markers.running],
    ];
    for (const [over, label] of cases) {
      const { unmount } = render(<CardBody node={node(over)} running={false} />);
      // The visible marker word; a running card's status circle also has "Running" as its spoken name.
      expect(screen.getAllByText(label).length).toBeGreaterThanOrEqual(1);
      unmount();
    }
    render(
      <CardBody
        node={node({ type: "ethics", status: "flagged", data: { reasons: [{}, {}] } })}
        running={false}
      />,
    );
    expect(screen.getByText(c.ethicsStatus.flagged(2))).toBeInTheDocument();
  });

  it("ArrowRight moves focus to nearest node in next column", async () => {
    const { nextFocus } = await import("@/lib/canvas/layout");
    const placed = layoutTree(
      tree("new").map((n) => ({
        id: n.id,
        type: n.type,
        sortOrder: n.sortOrder,
        createdAt: n.createdAt,
      })),
    );
    expect(nextFocus(placed, "o1", "ArrowRight")).toBe("s1");
  });

  it("MI3: a card that arrives after opening gets the enter class; reduced motion fades only", () => {
    const nodes = tree("new");
    const extra = node({
      id: "s2",
      type: "source",
      stage: "research",
      title: "Web and market · 8 found",
      data: {},
    });
    const view = (list: TreeNode[]) => (
      <div style={{ width: 1200, height: 800 }}>
        <TreeCanvas
          nodes={list}
          edges={[]}
          running={false}
          selectedId={null}
          onSelect={() => undefined}
        />
      </div>
    );
    const { rerender, unmount } = render(view(nodes));
    expect(screen.getByTestId("card-s1")).not.toHaveClass("animate-in");
    rerender(view([...nodes, extra]));
    expect(screen.getByTestId("card-s2")).toHaveClass("slide-in-from-bottom-2");
    unmount();

    reduced.value = true;
    const second = render(view(nodes));
    second.rerender(view([...nodes, extra]));
    expect(screen.getByTestId("card-s2")).toHaveClass("fade-in-0");
    expect(screen.getByTestId("card-s2")).not.toHaveClass("slide-in-from-bottom-2");
    reduced.value = false;
  });

  it("each lane name has a + to add a card (AC22.12)", async () => {
    const onAddCard = vi.fn();
    render(
      <div style={{ width: 1200, height: 800 }}>
        <TreeCanvas
          nodes={tree("new")}
          edges={[]}
          running={false}
          selectedId={null}
          onSelect={() => undefined}
          onAddCard={onAddCard}
        />
      </div>,
    );
    for (const lane of [
      "Objectives",
      "Findings",
      "Themes",
      "Opportunities",
      "Solutions",
      "Wireframes",
      "Tests",
    ]) {
      expect(screen.getByRole("button", { name: c.addCard(lane) })).toBeInTheDocument();
    }
    screen.getByRole("button", { name: c.addCard("Themes") }).click();
    expect(onAddCard).toHaveBeenCalledWith("themes");
  });

  it("the grouped Evidence card summarises its sources", () => {
    const groups = [
      { key: "papers", title: "Academic papers", count: 12, status: "done" },
      { key: "web", title: "Web and market", count: 8, status: "running" },
    ];
    const { unmount } = render(
      <CardBody
        node={node({ type: "source", title: "Research sources", data: { groups } })}
        running={false}
      />,
    );
    expect(screen.getByText(c.sourcesCollecting(1, 2))).toBeInTheDocument();
    unmount();
    render(
      <CardBody
        node={node({
          type: "source",
          title: "Research sources",
          data: { groups: groups.map((g) => ({ ...g, status: "done" })) },
        })}
        running={false}
      />,
    );
    expect(screen.getByText(c.sourcesSummary(20, 2))).toBeInTheDocument();
  });

  it("MI13: a card expands in place and collapses again", () => {
    const groups = [{ key: "papers", title: "Academic papers", count: 12, status: "done" }];
    const flagged = node({
      id: "e9",
      type: "ethics",
      stage: "ethics",
      status: "flagged",
      data: { reasons: [{ rule: "Hidden costs", reason: "Mentions a surprise fee." }] },
    });
    renderCanvas([
      ...tree("new"),
      node({
        id: "s9",
        type: "source",
        stage: "research",
        title: "Research sources",
        data: { groups },
      }),
      flagged,
    ]);
    const sources = screen.getByTestId("card-s9");
    // DS31: the opener is a footer line that says what is hidden.
    // (React Flow hides unmeasured cards in this test, so query by test id, not by role.)
    const opener = () => sources.querySelector<HTMLButtonElement>('[data-testid="card-opener"]')!;
    expect(opener()).toHaveTextContent(c.opener.sources);
    fireEvent.click(opener());
    expect(within(sources).getByText("Academic papers")).toBeInTheDocument();
    expect(opener()).toHaveTextContent(c.opener.hide);
    expect(opener()).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(opener());
    expect(within(sources).queryByText("Academic papers")).not.toBeInTheDocument();

    const ethics = screen.getByTestId("card-e9");
    fireEvent.click(ethics.querySelector<HTMLButtonElement>('[data-testid="card-opener"]')!);
    expect(within(ethics).getByText("Mentions a surprise fee.")).toBeInTheDocument();
  });

  it("MI15: a line into a card the running stage is producing flows; other lines stay still", () => {
    const props = {
      id: "e1",
      source: "a",
      target: "b",
      sourceX: 0,
      sourceY: 0,
      targetX: 100,
      targetY: 50,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    } as unknown as EdgeProps;
    const { container, rerender } = render(
      <ReactFlowProvider>
        <svg>
          <DashedEdge {...props} data={{ running: true }} />
        </svg>
      </ReactFlowProvider>,
    );
    expect(container.querySelector("path.dash-flow")).not.toBeNull();
    rerender(
      <ReactFlowProvider>
        <svg>
          <DashedEdge {...props} data={{ running: false }} />
        </svg>
      </ReactFlowProvider>,
    );
    expect(container.querySelector("path.dash-flow")).toBeNull();
  });
});
