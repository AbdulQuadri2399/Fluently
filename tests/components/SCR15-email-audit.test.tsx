import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  EmailAuditSection,
  useEmailAudit,
  type EmailAuditFns,
} from "@/components/email/EmailAuditSection";
import type { PhoneCheck } from "@/lib/email/phoneChecks";
import { emailCopy as c } from "@/components/email/copy";
import { canvasCopy as cc } from "@/components/canvas/copy";
import type { AuditFinding, EmailAuditView } from "@/lib/audit/service";

// The Overview of an email's panel (AC31.6–AC31.8, DS33): the quick audit's states, one
// "Needs attention" list with a tag on every item, and folds for what works.
const finding = (over: Partial<AuditFinding>): AuditFinding => ({
  id: Math.random().toString(36),
  part: "subject",
  lens: "content",
  verdict: "working",
  principleKey: "P001",
  principleName: "Step Shrinking",
  extra: false,
  outsideToolkit: false,
  strength: "High",
  proofKind: "quote",
  proofText: "Welcome to Examplebank",
  explanation: "The subject says what the email is about.",
  ...over,
});
const done = (over: Partial<EmailAuditView> = {}): EmailAuditView => ({
  status: "done",
  errorCode: null,
  shortlist: [
    { key: "P001", name: "Step Shrinking", extra: false },
    { key: "P002", name: "Loss Aversion", extra: true },
  ],
  droppedCount: 0,
  usedImage: true,
  usedMeasured: true,
  finishedAt: new Date().toISOString(),
  findings: [
    finding({ id: "w1" }),
    finding({
      part: "ctas",
      verdict: "friction",
      lens: "structure",
      strength: "Low",
      proofText: "Verify my identity",
    }),
    finding({
      part: "hero",
      lens: "visual",
      proofKind: "image",
      proofText: "the hero image",
      principleName: "Salience",
      extra: true,
      strength: "Med",
    }),
    finding({
      part: "body",
      lens: "visual",
      verdict: "friction",
      principleKey: null,
      principleName: null,
      outsideToolkit: true,
      strength: null,
      proofKind: "measured",
      proofText: '"Fine print" at 2.1 to 1',
      explanation: "Text this pale is hard to read.",
    }),
  ],
  ...over,
});
const fns = (view: EmailAuditView | null, extra: Partial<EmailAuditFns> = {}): EmailAuditFns => ({
  load: vi.fn(async () => view),
  start: vi.fn(async () => ({ ok: true as const, data: { started: true as const } })),
  ...extra,
});

function Overview({ fns: f, checks = null }: { fns: EmailAuditFns; checks?: PhoneCheck[] | null }) {
  const audit = useEmailAudit("e1", f);
  return <EmailAuditSection audit={audit} checks={checks} />;
}
const show = (f: EmailAuditFns, checks: PhoneCheck[] | null = null) =>
  render(<Overview fns={f} checks={checks} />);
const fold = (name: string) => screen.getByRole("region", { name });
const openFold = async (name: string) =>
  userEvent.click(within(fold(name)).getByRole("button", { name: new RegExp(name) }));

const checks: PhoneCheck[] = [
  { key: "width", ok: false, text: c.checks.shrunk(608) },
  { key: "contrast", ok: true, text: c.checks.contrastOk(10) },
];

beforeEach(() => localStorage.clear());

describe("email overview", () => {
  it("says the audit hasn't been run yet, and offers to run it", async () => {
    show(fns(null));
    expect(await screen.findByText(c.audit.notRun)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: c.audit.run })).toBeInTheDocument();
    expect(screen.getByTestId("audit-preview")).toHaveTextContent(c.audit.preview);
  });

  it("before an audit, failing technical checks already need attention", async () => {
    show(fns(null), checks);
    await screen.findByText(c.audit.notRun);
    const attention = fold(c.overview.needsAttention);
    expect(within(attention).getByText(c.checks.shrunk(608))).toBeInTheDocument();
    expect(within(attention).getByText(c.overview.technical)).toBeInTheDocument();
    // passes are folded away
    expect(screen.queryByText(c.checks.contrastOk(10))).not.toBeInTheDocument();
    await openFold(c.overview.checksPassed);
    expect(screen.getByText(c.checks.contrastOk(10))).toBeInTheDocument();
  });

  it("tags every item: toolkit principle, technical check", async () => {
    show(fns(done()), checks);
    expect(await screen.findByText(c.audit.summary(1, 2))).toBeInTheDocument();
    const attention = fold(c.overview.needsAttention);
    const tags = within(attention)
      .getAllByTestId("finding-kind")
      .map((t) => t.textContent);
    expect(tags).toEqual([c.overview.toolkit("Step Shrinking"), c.overview.technical]);
    expect(within(attention).getByText(c.audit.parts.ctas)).toBeInTheDocument();
    expect(within(attention).getByText(cc.strengthLabel("Low"))).toBeInTheDocument();
    expect(within(attention).getByText("“Verify my identity”")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: c.audit.again })).toBeInTheDocument();
    expect(screen.getByText(c.overview.kindsHelp)).toBeInTheDocument();
  });

  it("leaves out a measured problem the audit restates without a principle", async () => {
    show(fns(done()), checks);
    await screen.findByText(c.audit.summary(1, 2));
    expect(screen.queryByText("Text this pale is hard to read.")).not.toBeInTheDocument();
  });

  it("tags a problem outside the toolkit, with no strength", async () => {
    const outside = finding({
      id: "o1",
      verdict: "friction",
      principleKey: null,
      principleName: null,
      outsideToolkit: true,
      strength: null,
      proofText: "Dear customer",
      explanation: "Generic greeting.",
    });
    show(fns(done({ findings: [outside] })));
    await screen.findByText(c.audit.summary(1, 0));
    const attention = fold(c.overview.needsAttention);
    expect(within(attention).getByText(c.overview.outside)).toBeInTheDocument();
    expect(within(attention).queryByText(/strength/i)).not.toBeInTheDocument();
  });

  it("folds what works, with the picture-based proof labelled", async () => {
    show(fns(done()));
    await screen.findByText(c.audit.summary(1, 2));
    expect(screen.queryByText("the hero image")).not.toBeInTheDocument();
    await openFold(c.overview.workingWell);
    const working = fold(c.overview.workingWell);
    expect(within(working).getByText(c.overview.toolkit("Salience"))).toBeInTheDocument();
    expect(within(working).getByText(new RegExp(c.audit.proofImage))).toBeInTheDocument();
    expect(within(working).getByText("the hero image")).toBeInTheDocument();
  });

  it("remembers a fold you opened", async () => {
    const { unmount } = show(fns(done()));
    await screen.findByText(c.audit.summary(1, 2));
    await openFold(c.overview.workingWell);
    unmount();
    show(fns(done()));
    expect(await screen.findByText("the hero image")).toBeInTheDocument();
  });

  it("says nothing needs attention when nothing does", async () => {
    show(fns(done({ findings: [finding({ id: "w" })] })), [checks[1]!]);
    expect(await screen.findByText(c.overview.nothing)).toBeInTheDocument();
  });

  it("lists the principles used, and marks any outside the shortlist", async () => {
    show(fns(done()));
    await screen.findByText(c.audit.summary(1, 2));
    await openFold(c.audit.usedPrinciples(2));
    expect(screen.getByText(`Loss Aversion · ${c.audit.extraMarker}`)).toBeInTheDocument();
  });

  it("tells you what was left out, and what the audit couldn't use", async () => {
    show(fns(done({ droppedCount: 2, usedImage: false, usedMeasured: false })));
    expect(await screen.findByText(c.audit.dropped(2))).toBeInTheDocument();
    expect(screen.getByText(c.audit.noImage)).toBeInTheDocument();
  });

  it("explains a failure, and a missing toolkit in particular", async () => {
    const { unmount } = show(
      fns(done({ status: "failed", errorCode: "unavailable", findings: [] })),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(c.audit.failed);
    unmount();
    show(fns(done({ status: "failed", errorCode: "no_toolkit", findings: [] })));
    expect(await screen.findByRole("alert")).toHaveTextContent(c.audit.noToolkit);
  });

  it("says so when it can't start", async () => {
    show(
      fns(null, {
        start: vi.fn(async () => ({ ok: false as const, code: "unavailable" as const })),
      }),
    );
    await userEvent.click(await screen.findByRole("button", { name: c.audit.run }));
    expect(await screen.findByRole("alert")).toHaveTextContent(c.audit.failed);
  });
});

describe("email overview while the audit runs", () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  it("shows it running, keeps checking, and shows the result when done", async () => {
    const states: (EmailAuditView | null)[] = [
      null,
      done({ status: "running", findings: [] }),
      done({ status: "running", findings: [] }),
      done(),
    ];
    const load = vi.fn(
      async () => states[Math.min(load.mock.calls.length - 1, states.length - 1)]!,
    );
    const f: EmailAuditFns = {
      load,
      start: vi.fn(async () => ({ ok: true as const, data: { started: true as const } })),
    };
    show(f);
    await userEvent.click(await screen.findByRole("button", { name: c.audit.run }));
    expect(f.start).toHaveBeenCalledWith("e1");
    expect(await screen.findByRole("status")).toHaveTextContent(c.audit.running);
    expect(screen.queryByText(c.audit.summary(1, 2))).not.toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(4500);
    });
    expect(await screen.findByText(c.audit.summary(1, 2))).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
