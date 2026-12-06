import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { researchCopy as c } from "@/components/report/copy";
import { ResearchReportView } from "@/components/report/ResearchReportView";
import { questionStatus, type ResearchFinding, type ResearchReport } from "@/lib/report/research";

// P1.7 Research report (AC34.1, AC32.5).
const f = (over: Partial<ResearchFinding>): ResearchFinding => ({
  id: crypto.randomUUID(),
  ref: "F1",
  text: "People speed up when they can see how close they are to finishing.",
  citations: [1],
  aiInference: false,
  kind: "quantitative",
  stance: "supports",
  sources: 1,
  ...over,
});

const report: ResearchReport = {
  ready: true,
  project: { id: "p1", name: "Examplebank onboarding" },
  hasStale: false,
  objectives: [
    {
      id: "o1",
      label: "Behavioural objective",
      text: "Upload ID on day one",
      lowSpecificity: false,
    },
  ],
  sourceGroups: [],
  summary: { questions: 2, answered: 1, findings: 3, sources: 2, kinds: 2 },
  questions: [
    {
      n: 1,
      question: "What makes the photo step feel like effort?",
      status: "answered",
      answer: "Repeated failed tries and not knowing how long is left.",
      unknown: "How much each cause contributes.",
      findings: [
        f({ citations: [1] }),
        f({
          text: "Reviews describe giving up.",
          citations: [2],
          kind: "qualitative",
          stance: "contradicts",
        }),
      ],
      sources: 2,
      agree: 1,
      disagree: 1,
    },
    {
      n: 2,
      question: "Who do people ask for help?",
      status: "none",
      answer: "",
      unknown: "No source looked at this directly.",
      findings: [],
      sources: 0,
      agree: 0,
      disagree: 0,
    },
  ],
  otherFindings: [
    f({
      text: "People may hesitate because it feels like a test.",
      citations: [],
      aiInference: true,
      kind: null,
    }),
  ],
  themes: [
    {
      id: "t1",
      title: "Progress isn't visible",
      summary: "People can't tell how many steps remain.",
      strength: "High",
      reason: null,
      stale: false,
      findings: [],
    },
  ],
  gaps: { total: 0, discovery: [], generative: [], methods: [] },
  citations: [
    {
      n: 1,
      id: "s1",
      handle: "S1",
      type: "paper",
      title: "The goal-gradient hypothesis",
      url: null,
      authors: [],
      year: 2006,
      doi: null,
      retrievedAt: "2026-12-06T00:00:00Z",
    },
    {
      n: 2,
      id: "s2",
      handle: "S2",
      type: "social",
      title: "App reviews",
      url: "https://example.org/r",
      authors: [],
      year: null,
      doi: null,
      retrievedAt: "2026-12-06T00:00:00Z",
    },
  ],
};

describe("SCR9 Research report", () => {
  it("status is set by code: no sourced finding = none; two sources, none disagreeing = answered; else partly", () => {
    expect(questionStatus([])).toBe("none");
    expect(questionStatus([f({ citations: [], aiInference: true })])).toBe("none");
    expect(questionStatus([f({ citations: [1] })])).toBe("partly");
    expect(questionStatus([f({ citations: [1] }), f({ citations: [2] })])).toBe("answered");
    expect(
      questionStatus([f({ citations: [1] }), f({ citations: [2], stance: "contradicts" })]),
    ).toBe("partly");
  });

  it("one section per question: status, answer, findings with kind and disagreement, what's unknown", () => {
    render(<ResearchReportView report={report} canvasHref="/projects/p1" />);
    expect(screen.getByRole("heading", { name: c.title, level: 1 })).toBeInTheDocument();
    expect(screen.getByText(c.summary(report.summary))).toBeInTheDocument();
    const [q1, q2] = screen.getAllByTestId("research-question");
    expect(q1).toHaveAttribute("data-status", "answered");
    expect(within(q1!).getByText(c.status.answered)).toBeInTheDocument();
    expect(within(q1!).getByText(c.agreement(2, 1, 1))).toBeInTheDocument();
    expect(within(q1!).getByText("Quantitative")).toBeInTheDocument();
    expect(within(q1!).getByText(c.disagrees)).toBeInTheDocument();
    expect(within(q1!).getByText("How much each cause contributes.")).toBeInTheDocument();
    expect(q2).toHaveAttribute("data-status", "none");
    expect(within(q2!).getByText(c.status.none)).toBeInTheDocument();
    expect(within(q2!).getByText(c.answerNone)).toBeInTheDocument();
  });

  it("other findings, themes in the evidence and numbered references; nothing about emails", () => {
    render(<ResearchReportView report={report} canvasHref="/projects/p1" />);
    expect(screen.getByRole("heading", { name: c.sections.other })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: c.sections.themes })).toBeInTheDocument();
    expect(screen.getByText("High strength")).toBeInTheDocument();
    expect(document.getElementById("ref-1")).toHaveTextContent("The goal-gradient hypothesis");
    // Only the intro mentions emails, to say this report doesn't cover them.
    expect(screen.getAllByText(/email/i).map((e) => e.textContent)).toEqual([c.intro]);
  });
});
