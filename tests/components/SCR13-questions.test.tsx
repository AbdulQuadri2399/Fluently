import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { questionsCopy as c } from "@/components/research/copy";
import { QuestionsDialog, type QuestionsFns } from "@/components/research/QuestionsDialog";
import { QuestionsEditor, questionsProblem } from "@/components/research/QuestionsEditor";

// P1.8 research questions (AC32.1 to AC32.3).
const Q = ["Where do people stop?", "What makes it hard?", "What would help them finish?"];

function Editor({ start = Q }: { start?: string[] }) {
  const [v, setV] = useState(start);
  return (
    <>
      <QuestionsEditor value={v} onChange={setV} />
      <output data-testid="value">{JSON.stringify(v)}</output>
    </>
  );
}
const value = () => JSON.parse(screen.getByTestId("value").textContent!) as string[];

describe("SCR13 research questions", () => {
  it("3 to 8, each with a few words", () => {
    expect(questionsProblem(Q.slice(0, 2))).toBe(c.tooFew);
    expect(questionsProblem(Array(9).fill("A question?"))).toBe(c.tooMany);
    expect(questionsProblem(Q)).toBeNull();
  });

  it("edit, move, remove and add (AC32.1)", async () => {
    const user = userEvent.setup();
    render(<Editor />);
    await user.click(screen.getByRole("button", { name: c.moveDown(1) }));
    expect(value()[1]).toBe(Q[0]);
    await user.click(screen.getByRole("button", { name: c.remove(3) }));
    expect(value()).toHaveLength(2);
    expect(screen.getByText(c.tooFew)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: c.add }));
    await user.type(screen.getByLabelText(c.label(3)), "Who helps them?");
    expect(value()).toEqual([Q[1], Q[0], "Who helps them?"]);
    expect(screen.queryByText(c.tooFew)).toBeNull();
  });

  it("paste your own: one per line replaces the list, list markers removed", async () => {
    const user = userEvent.setup();
    render(<Editor />);
    await user.click(screen.getByRole("button", { name: c.paste }));
    const box = screen.getByLabelText(c.pasteLabel);
    await user.clear(box);
    await user.type(box, "1. First one?{enter}- Second one?{enter}{enter}Third one?");
    await user.click(screen.getByRole("button", { name: c.usePasted }));
    expect(value()).toEqual(["First one?", "Second one?", "Third one?"]);
  });

  it("before research: writes questions when there are none, shows the cost, saves then starts (AC32.1 to AC32.3)", async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    const fns: QuestionsFns = {
      list: vi.fn(async () => ({
        ok: true as const,
        data: { questions: [], researchRan: false, review: true, roughCost: "£0.42" },
      })),
      write: vi.fn(async () => ({ ok: true as const, data: Q })),
      save: vi.fn(async (input) => {
        calls.push(`save:${input.origin}:${input.questions.length}`);
        return { ok: true as const, data: undefined };
      }),
      setReview: vi.fn(async () => ({ ok: true as const, data: undefined })),
    };
    const onStart = vi.fn(async () => {
      calls.push("start");
    });
    render(
      <QuestionsDialog
        projectId="p1"
        fns={fns}
        open
        onOpenChange={() => undefined}
        onStart={onStart}
      />,
    );
    expect(await screen.findByDisplayValue(Q[0]!)).toBeInTheDocument();
    expect(fns.write).toHaveBeenCalledWith("p1");
    expect(screen.getByText(c.cost("£0.42"))).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: c.review }));
    expect(fns.setReview).toHaveBeenCalledWith(false);
    await user.click(screen.getByRole("button", { name: c.start }));
    await waitFor(() => expect(calls).toEqual(["save:ai:3", "start"]));
  });

  it("edited questions are saved as the member's; research that already ran says it will go out of date", async () => {
    const user = userEvent.setup();
    const save = vi.fn(async () => ({ ok: true as const, data: undefined }));
    const fns: QuestionsFns = {
      list: async () => ({
        ok: true as const,
        data: { questions: Q, researchRan: true, review: true, roughCost: "£0.42" },
      }),
      write: vi.fn(),
      save,
      setReview: async () => ({ ok: true as const, data: undefined }),
    };
    render(
      <QuestionsDialog
        projectId="p1"
        fns={fns}
        open
        onOpenChange={() => undefined}
        onStart={async () => undefined}
      />,
    );
    expect(await screen.findByText(c.staleNote)).toBeInTheDocument();
    expect(fns.write).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText(c.label(1)), " Really?");
    await user.click(screen.getByRole("button", { name: c.start }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith(expect.objectContaining({ origin: "human" })),
    );
  });
});
