import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { adminClient, createIsolatedAdmin } from "../helpers/supabase";
import { projectWithBrief } from "../helpers/brief";
import type { AiCall, UsageRow } from "@/lib/ai/client";
import { defaultResponders, fakeAuditReport, FakeAiClient } from "@/lib/ai/fake";
import { buildAuditReport } from "@/lib/audit/service";
import { addEmail } from "@/lib/email/service";
import { approveObjectives } from "@/lib/intake/approve";
import { runAuditReport } from "@/lib/jobs/auditReport";
import { ethicsGate } from "@/lib/jobs/ethics";
import { runEmailAudit } from "@/lib/jobs/emailAudit";
import { runResearch } from "@/lib/jobs/research";
import { getAuditReport } from "@/lib/report/audit";
import { startStage } from "@/lib/stages/service";
import { saveToolkitVersion } from "@/lib/toolkit/service";

// J10 audit report (P1.9, AC34.2, AC34.5, AC33.2): every email judged against both objectives,
// every issue with the toolkit lens and the research lens, grouped under the research themes.
const html = readFileSync("fixtures/emails/welcome.html", "utf8");
const db = adminClient() as never;
const usage: UsageRow[] = [];
const fake = new FakeAiClient(async (r) => void usage.push(r));
const withResponder = (fn: (call: AiCall<unknown>) => unknown) =>
  new FakeAiClient(async () => undefined, { ...defaultResponders, audit_report: fn });

describe("J10 audit report", () => {
  let admin: Awaited<ReturnType<typeof createIsolatedAdmin>>;

  beforeAll(async () => {
    admin = await createIsolatedAdmin();
    const saved = await saveToolkitVersion(admin.client, {
      fileName: "t.csv",
      content: readFileSync("fixtures/toolkit/sample-toolkit.csv", "utf8"),
    });
    if (!saved.ok) throw new Error(saved.code);
  });

  /** A project with finished research and one email. */
  async function researched() {
    const projectId = await projectWithBrief(admin.client, {
      audience_context: "People abandon the ID photo step; progress and effort matter",
    });
    const approved = await approveObjectives(admin.client, projectId);
    if (!approved.ok) throw new Error(approved.code);
    await ethicsGate(db, fake, approved.data.stageRunId);
    const run = await startStage(admin.client, projectId, "research");
    if (!run.ok) throw new Error(run.code);
    expect(await runResearch(db, run.data.stageRunId)).toBe("succeeded");
    const email = await addEmail(admin.client, {
      source: "paste",
      projectId,
      subject: "Welcome to Examplebank",
      html,
    });
    if (!email.ok) throw new Error(email.code);
    return { projectId, emailId: email.data.id };
  }

  it("every issue carries both lenses", async () => {
    const { projectId } = await researched();
    const res = await runAuditReport(db, fake, { projectId });
    expect(res).toEqual({ emails: 1, done: 1, failed: 0 });
    const report = (await getAuditReport(admin.client, projectId))!;
    expect(report.state).toBe("built");
    const issues = [...report.themes.flatMap((t) => t.issues), ...report.unthemed];
    expect(issues.length).toBeGreaterThan(1);
    for (const i of issues) {
      // Toolkit lens: a principle (with strength); research lens: a cited card, or none.
      expect(i.toolkit?.name).toBeTruthy();
      expect(i.objective).toMatch(/^(behavioural|business|both)$/);
      expect(i.proofText.length).toBeGreaterThan(1);
      expect("research" in i).toBe(true);
      if (i.research) {
        expect(i.research.ref).toMatch(/^(F|T)\d+$/);
        expect(["agrees", "conflicts"]).toContain(i.research.stance);
      }
    }
    expect(issues.some((i) => i.research?.stance === "agrees")).toBe(true);
    expect(issues.some((i) => i.research?.stance === "conflicts")).toBe(true);
    // Problems outside the toolkit sit apart, never under a theme.
    expect(report.outsideToolkit.every((i) => i.toolkit === null)).toBe(true);
    expect(report.outOfDate).toBe(false);
  });

  it("issues sit under research themes", async () => {
    const { projectId } = await researched();
    const themes =
      (
        await adminClient()
          .from("nodes")
          .select("id")
          .eq("project_id", projectId)
          .eq("type", "theme")
          .is("deleted_at", null)
      ).data ?? [];
    expect(themes.length).toBeGreaterThan(0);
    // Cite a theme directly, so the grouping does not depend on which findings the fake picked.
    const ai = withResponder((call) => {
      const out = fakeAuditReport({
        subject: String(call.input?.subject ?? ""),
        ctas: (call.input?.ctas as string[]) ?? [],
        links: (call.input?.links as string[]) ?? [],
        bodyWords: String(call.input?.bodyStart ?? ""),
        shortlist: (call.input?.shortlist as string[]) ?? [],
        hasImage: false,
        refs: ["T1"],
      });
      return out;
    });
    await runAuditReport(db, ai, { projectId });
    const report = (await getAuditReport(admin.client, projectId))!;
    expect(report.themes.length).toBeGreaterThan(0);
    expect(report.themes[0]!.ref).toBe("T1");
    for (const i of report.themes[0]!.issues) expect(i.research?.ref).toBe("T1");
    expect(report.summary.themes).toBe(report.themes.length);
  });

  it("a made-up research reference is dropped, and the issue kept without it", async () => {
    const { projectId, emailId } = await researched();
    const ai = withResponder((call) => {
      const out = fakeAuditReport({
        subject: String(call.input?.subject ?? ""),
        ctas: (call.input?.ctas as string[]) ?? [],
        bodyWords: String(call.input?.bodyStart ?? ""),
        shortlist: (call.input?.shortlist as string[]) ?? [],
        hasImage: false,
        refs: ["F99"],
      });
      return out;
    });
    await runAuditReport(db, ai, { projectId });
    const audit = (
      await adminClient()
        .from("email_audits")
        .select("dropped")
        .eq("email_id", emailId)
        .eq("depth", "full")
        .single()
    ).data!;
    expect((audit.dropped as { reason: string }[]).some((d) => d.reason === "unknown_ref")).toBe(
      true,
    );
    const report = (await getAuditReport(admin.client, projectId))!;
    const issues = [...report.themes.flatMap((t) => t.issues), ...report.unthemed];
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.every((i) => i.research === null)).toBe(true);
  });

  it("the report goes out of date when an email changes", async () => {
    const { projectId, emailId } = await researched();
    await runAuditReport(db, fake, { projectId });
    expect((await getAuditReport(admin.client, projectId))!.outOfDate).toBe(false);
    // The email's quick audit is run again after the report was built.
    await new Promise((r) => setTimeout(r, 20));
    await runEmailAudit(db, fake, { emailId });
    expect((await getAuditReport(admin.client, projectId))!.outOfDate).toBe(true);
    // Building it again brings it up to date; a new email makes it out of date again.
    await runAuditReport(db, fake, { projectId });
    expect((await getAuditReport(admin.client, projectId))!.outOfDate).toBe(false);
    await addEmail(admin.client, { source: "paste", projectId, subject: "Second email", html });
    expect((await getAuditReport(admin.client, projectId))!.outOfDate).toBe(true);
  });

  it("the report goes out of date when a theme changes", async () => {
    const { projectId } = await researched();
    await runAuditReport(db, fake, { projectId });
    await new Promise((r) => setTimeout(r, 20));
    const { data: theme } = await adminClient()
      .from("nodes")
      .select("id")
      .eq("project_id", projectId)
      .eq("type", "theme")
      .limit(1)
      .single();
    await adminClient().from("nodes").update({ title: "Edited theme" }).eq("id", theme!.id);
    expect((await getAuditReport(admin.client, projectId))!.outOfDate).toBe(true);
  });

  it("building needs finished research and an email, and marks every email running", async () => {
    const projectId = await projectWithBrief(admin.client, {});
    const launched: string[] = [];
    expect(await buildAuditReport(admin.client, projectId, (p) => launched.push(p))).toEqual({
      ok: false,
      code: "conflict",
    });
    const ready = await researched();
    expect(await buildAuditReport(admin.client, ready.projectId, (p) => launched.push(p))).toEqual({
      ok: true,
      data: { started: true },
    });
    expect(launched).toEqual([ready.projectId]);
    expect((await getAuditReport(admin.client, ready.projectId))!.state).toBe("building");
  });

  it("a late email is audited alone; the others keep their audits (P1.10, AC31.9)", async () => {
    const { projectId, emailId } = await researched();
    await runAuditReport(db, fake, { projectId });
    await new Promise((r) => setTimeout(r, 20));
    const late = await addEmail(admin.client, {
      source: "paste",
      projectId,
      subject: "Your ID check is waiting",
      html,
    });
    if (!late.ok) throw new Error(late.code);
    const launched: string[][] = [];
    expect(
      await buildAuditReport(admin.client, projectId, (_p, _by, ids) => launched.push(ids)),
    ).toEqual({ ok: true, data: { started: true } });
    expect(launched).toEqual([[late.data.id]]);
    // The first email's full audit is still done; only the late one is running.
    const { data: audits } = await adminClient()
      .from("email_audits")
      .select("email_id, status")
      .eq("project_id", projectId)
      .eq("depth", "full");
    expect(Object.fromEntries(audits!.map((a) => [a.email_id, a.status]))).toEqual({
      [emailId]: "done",
      [late.data.id]: "running",
    });
    await runAuditReport(db, fake, { projectId, emailIds: [late.data.id] });
    const report = (await getAuditReport(admin.client, projectId))!;
    expect(report.outOfDate).toBe(false);
    expect(report.summary.emails).toBe(2);
  });
});
