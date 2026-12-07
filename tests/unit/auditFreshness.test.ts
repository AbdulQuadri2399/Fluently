import { describe, expect, it } from "vitest";
import { emailsNeedingAudit } from "@/lib/report/auditFreshness";

// P1.10 (AC31.9, D53): which emails a rebuild of the Audit report audits again.
const t = (m: number) => new Date(Date.UTC(2026, 11, 7, 9, m)).toISOString();
const full = (email_id: string, at: string, run = "r1") => ({
  email_id,
  depth: "full",
  status: "done",
  finished_at: at,
  updated_at: at,
  research_run_id: run,
});

describe("emailsNeedingAudit", () => {
  const emails = [
    { id: "a", updated_at: t(0) },
    { id: "b", updated_at: t(0) },
  ];

  it("only an email with no full audit needs one", () => {
    const need = emailsNeedingAudit({
      emails: [...emails, { id: "late", updated_at: t(5) }],
      audits: [full("a", t(1)), full("b", t(1))],
      latestRunId: "r1",
      researchNodes: [{ updated_at: t(0) }],
    });
    expect([...need]).toEqual(["late"]);
  });

  it("an edited email or a newer quick audit needs a new full audit", () => {
    const need = emailsNeedingAudit({
      emails: [{ id: "a", updated_at: t(3) }, emails[1]!],
      audits: [full("a", t(1)), full("b", t(1)), { ...full("b", t(4)), depth: "quick" }],
      latestRunId: "r1",
      researchNodes: [],
    });
    expect([...need].sort()).toEqual(["a", "b"]);
  });

  it("new research or a changed theme makes every email need one", () => {
    const audits = [full("a", t(1)), full("b", t(2))];
    expect(emailsNeedingAudit({ emails, audits, latestRunId: "r2", researchNodes: [] }).size).toBe(
      2,
    );
    expect([
      ...emailsNeedingAudit({
        emails,
        audits,
        latestRunId: "r1",
        researchNodes: [
          { updated_at: t(1) + "" },
          { updated_at: new Date(Date.parse(t(1)) + 30_000).toISOString() },
        ],
      }),
    ]).toEqual(["a"]);
  });
});
