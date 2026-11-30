import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { canvasCopy as c } from "@/components/canvas/copy";
import { CardBody } from "@/components/canvas/NodeCard";
import { StatusCircle } from "@/components/ui/status-circle";
import { statusCircleMeta } from "@/components/ui/status-circle.meta";
import type { TreeNode } from "@/lib/canvas/load";

// DS13: the status circle, alone and on the card.
describe("StatusCircle (status-circle.meta.ts)", () => {
  it.each(statusCircleMeta.variants.axes.state)("%s is announced by its words", (state) => {
    const s = state as "new" | "running" | "done" | "stale";
    render(<StatusCircle state={s} label={c.runState[s]} />);
    const img = screen.getByRole("img", { name: c.runState[s] });
    expect(img).toHaveAttribute("data-state", s);
    const vars = img.innerHTML.match(/--[a-z][a-z0-9-]*/g) ?? [];
    expect(vars.every((v) => v.startsWith("--status-circle-"))).toBe(true);
  });

  it("out of date carries its reason, and only running turns (stopped under reduced motion)", () => {
    const { container } = render(
      <>
        <StatusCircle state="stale" label={c.runState.stale} reason={c.runState.edited} />
        <StatusCircle state="running" label={c.runState.running} />
      </>,
    );
    expect(
      screen.getByRole("img", { name: `${c.runState.stale}. ${c.runState.edited}` }),
    ).toBeInTheDocument();
    const running = container.querySelector("[data-state='running']")!;
    expect(running.getAttribute("class")).toContain("animate-[spin");
    expect(running.getAttribute("class")).toContain("motion-reduce:animate-none");
  });
});

const node = (over: Partial<TreeNode>): TreeNode => ({
  id: "n1",
  type: "theme",
  stage: "research",
  title: "The ID step feels like too much effort",
  data: {},
  status: "ok",
  stale: false,
  lowSpecificity: false,
  provenance: "ai",
  model: null,
  sortOrder: 1,
  createdAt: new Date().toISOString(),
  stageRunId: null,
  version: 1,
  updatedByName: "A",
  confidence: null,
  ...over,
});

describe("status circle on a card", () => {
  it.each([
    ["an AI card that ran", {}, c.runState.done],
    ["an edited AI card", { provenance: "ai_edited" }, `${c.runState.stale}. ${c.runState.edited}`],
    ["a card whose source changed", { stale: true }, `${c.runState.stale}. ${c.runState.upstream}`],
    ["a card added by hand", { provenance: "human" }, c.runState.new],
    ["a running card", { status: "running" }, c.runState.running],
  ] as const)("%s says so", (_, over, name) => {
    render(<CardBody node={node(over as Partial<TreeNode>)} running={false} />);
    expect(screen.getByRole("img", { name })).toBeInTheDocument();
  });

  it("a failed card keeps its Failed marker and shows no circle", () => {
    render(<CardBody node={node({ status: "failed" })} running={false} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
