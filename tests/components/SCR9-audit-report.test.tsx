import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AuditReportView } from "@/components/report/AuditReportView";
import { auditCopy as c } from "@/components/report/copy";
import type { AuditIssue, AuditReport } from "@/lib/report/audit";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/actions/audit", () => ({ buildAuditReport: vi.fn() }));

const issue = (over: Partial<AuditIssue>): AuditIssue => ({
  id: crypto.randomUUID(),
  emailId: "e1",
  emailSubject: "Welcome to Examplebank",
  part: "ctas",
  lens: "content",
  verdict: "friction",
  objective: "behavioural",
  toolkit: { name: "Goal gradient", strength: "High", extra: false },
  research: {
    ref: "F2",
    text: "People speed up near the end.",
    stance: "agrees",
    note: "The research found the same pattern.",
  },
  proofKind: "quote",
  proofText: "Verify my identity",
  explanation: "The button doesn't say how long it takes.",
  ...over,
});

const base = (over: Partial<AuditReport>): AuditReport => ({
  state: "built",
  project: { id: "p1", name: "Onboarding emails" },
  objectives: [
    { id: "o1", label: "Business objective", text: "Raise ID checks", lowSpecificity: false },
  ],
  ethics: null,
  emails: [{ id: "e1", subject: "Welcome to Examplebank", status: "done" }],
  outOfDate: false,
  builtAt: "2026-12-07T10:00:00Z",
  summary: { emails: 1, issues: 3, friction: 2, working: 1, themes: 1 },
  themes: [
    {
      id: "t1",
      ref: "T1",
      title: "The ID step takes too much effort",
      issues: [
        issue({}),
        issue({
          verdict: "working",
          objective: "both",
          research: { ref: "T1", text: "Effort", stance: "conflicts", note: null },
        }),
      ],
    },
  ],
  unthemed: [],
  measured: [
    issue({
      proofKind: "measured",
      toolkit: null,
      research: null,
      proofText: "The first button starts 640 px down",
    }),
  ],
  outsideToolkit: [],
  ...over,
});

describe("SCR9 Audit report (P1.9, AC34.2)", () => {
  it("groups issues under themes, each with the toolkit and the research lens", () => {
    render(<AuditReportView report={base({})} />);
    const theme = screen.getByTestId("audit-theme");
    expect(within(theme).getByRole("heading", { level: 3 })).toHaveTextContent(
      "T1The ID step takes too much effort",
    );
    const issues = within(theme).getAllByTestId("audit-issue");
    expect(issues).toHaveLength(2);
    for (const i of issues) {
      expect(within(i).getByTestId("lens-toolkit")).toHaveTextContent("Goal gradient");
      expect(within(i).getByTestId("lens-research")).toBeInTheDocument();
    }
    expect(within(issues[0]!).getByTestId("lens-research")).toHaveTextContent(c.research.agrees);
    expect(within(issues[0]!).getByText(/Behavioural objective/)).toBeInTheDocument();
    expect(within(issues[1]!).getByTestId("lens-research")).toHaveTextContent(c.research.conflicts);
    expect(screen.getByRole("heading", { name: c.sections.measured })).toBeInTheDocument();
    expect(screen.getByText(c.neurons)).toBeInTheDocument();
    expect(screen.getByText(/1 email · 3 issues · 1 theme/)).toBeInTheDocument();
  });

  it("says when the research says nothing", () => {
    render(
      <AuditReportView
        report={base({
          themes: [],
          unthemed: [issue({ research: null })],
        })}
      />,
    );
    expect(screen.getByRole("heading", { name: c.sections.unthemed })).toBeInTheDocument();
    expect(screen.getByTestId("lens-research")).toHaveTextContent(c.research.none);
  });

  it("offers to build it, shows progress while building, and flags out of date", () => {
    const { rerender } = render(
      <AuditReportView
        report={base({ state: "notBuilt", emails: [{ id: "e1", subject: "A", status: null }] })}
      />,
    );
    expect(screen.getByRole("button", { name: c.build })).toBeInTheDocument();
    expect(screen.queryByTestId("audit-issue")).not.toBeInTheDocument();
    rerender(
      <AuditReportView
        report={base({
          state: "building",
          emails: [
            { id: "e1", subject: "A", status: "done" },
            { id: "e2", subject: "B", status: "running" },
          ],
        })}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(c.building(1, 2));
    expect(screen.queryByRole("button", { name: c.build })).not.toBeInTheDocument();
    rerender(<AuditReportView report={base({ outOfDate: true })} />);
    expect(screen.getByText(c.outOfDate)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: c.rebuild })).toBeInTheDocument();
  });

  it("names an email that couldn't be audited", () => {
    render(
      <AuditReportView
        report={base({
          emails: [
            { id: "e1", subject: "Welcome to Examplebank", status: "done" },
            { id: "e2", subject: "Reminder", status: "failed" },
          ],
        })}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(c.failedEmail("Reminder"));
    expect(screen.getByRole("button", { name: c.retry })).toBeInTheDocument();
  });
});
