import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { adminClient, createIsolatedAdmin } from "../helpers/supabase";
import { projectWithBrief } from "../helpers/brief";
import { FakeAiClient } from "@/lib/ai/fake";
import { addEmail } from "@/lib/email/service";
import { approveObjectives } from "@/lib/intake/approve";
import { runAuditReport } from "@/lib/jobs/auditReport";
import { ethicsGate } from "@/lib/jobs/ethics";
import { runEmailAudit } from "@/lib/jobs/emailAudit";
import { runResearch } from "@/lib/jobs/research";
import { runThemes } from "@/lib/jobs/themes";
import { getAuditReport } from "@/lib/report/audit";
import { redrawThemes } from "@/lib/research/themes";
import { startStage } from "@/lib/stages/service";
import { saveToolkitVersion } from "@/lib/toolkit/service";

// J9 themes (P1.10, AC33.3, AC31.9): themes drawn again from the research findings and the
// emails' friction findings, without searching again; the Audit report groups its issues by them.
const html = readFileSync("fixtures/emails/welcome.html", "utf8");
const db = adminClient() as never;
const fake = new FakeAiClient(async () => undefined);

describe("J9 themes", () => {
  let admin: Awaited<ReturnType<typeof createIsolatedAdmin>>;

  beforeAll(async () => {
    admin = await createIsolatedAdmin();
    const saved = await saveToolkitVersion(admin.client, {
      fileName: "t.csv",
      content: readFileSync("fixtures/toolkit/sample-toolkit.csv", "utf8"),
    });
    if (!saved.ok) throw new Error(saved.code);
  });

  /** Finished research, then an email added late with its quick audit (friction findings). */
  async function researchedWithLateEmail() {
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
    await runEmailAudit(db, fake, { emailId: email.data.id });
    return { projectId, emailId: email.data.id };
  }

  const nodes = async (projectId: string, type: string) =>
    (
      await adminClient()
        .from("nodes")
        .select("id, title, data, stale, provenance")
        .eq("project_id", projectId)
        .eq("type", type)
        .is("deleted_at", null)
    ).data!;
  const edgesTo = async (ids: string[]) =>
    (await adminClient().from("edges").select("from_id, to_id").in("to_id", ids)).data!;

  it("themes link to findings", async () => {
    const { projectId } = await researchedWithLateEmail();
    const friction = (await nodes(projectId, "finding")).filter(
      (n) => (n.data as { origin?: string }).origin === "friction",
    );
    expect(friction.length).toBeGreaterThan(0);
    const before = await nodes(projectId, "theme");
    // AC31.9: the late email marked the themes out of date.
    expect(before.some((t) => t.stale)).toBe(true);

    const res = await runThemes(db, fake, { projectId });
    expect(res.themes).toBeGreaterThan(0);
    const themes = await nodes(projectId, "theme");
    // The old AI-made themes were replaced, and none is out of date now.
    expect(themes.map((t) => t.id).some((id) => before.some((b) => b.id === id))).toBe(false);
    expect(themes.every((t) => !t.stale)).toBe(true);
    const edges = await edgesTo(themes.map((t) => t.id));
    for (const t of themes) expect(edges.some((e) => e.to_id === t.id)).toBe(true);
    // Every friction finding now sits under a theme, beside the research.
    for (const f of friction) expect(edges.some((e) => e.from_id === f.id)).toBe(true);
  });

  it("audit issues link to a theme", async () => {
    const { projectId } = await researchedWithLateEmail();
    await runThemes(db, fake, { projectId });
    await runAuditReport(db, fake, { projectId });
    const themes = await nodes(projectId, "theme");
    const { data: rows } = await adminClient()
      .from("email_findings")
      .select("theme_node_id, audit:email_audits!inner(depth)")
      .eq("audit.depth", "full")
      .eq("project_id", projectId);
    const linked = rows!.filter((r) => r.theme_node_id);
    expect(linked.length).toBeGreaterThan(0);
    for (const r of linked) expect(themes.some((t) => t.id === r.theme_node_id)).toBe(true);
    const report = (await getAuditReport(admin.client, projectId))!;
    expect(report.outOfDate).toBe(false);
    expect(report.themes.some((t) => t.issues.length > 0)).toBe(true);
  });

  it("redrawing makes a built Audit report out of date; themes people wrote stay", async () => {
    const { projectId } = await researchedWithLateEmail();
    await runAuditReport(db, fake, { projectId });
    const own = (await nodes(projectId, "theme"))[0]!;
    await adminClient().from("nodes").update({ provenance: "human" }).eq("id", own.id);
    await new Promise((r) => setTimeout(r, 20));
    await runThemes(db, fake, { projectId });
    expect((await nodes(projectId, "theme")).some((t) => t.id === own.id)).toBe(true);
    expect((await getAuditReport(admin.client, projectId))!.outOfDate).toBe(true);
  });

  it("redrawing needs finished research (O43)", async () => {
    const projectId = await projectWithBrief(admin.client, {});
    const ran: string[] = [];
    const run = async (p: string) => {
      ran.push(p);
      return { themes: 0, findings: 0, linked: 0 };
    };
    expect(await redrawThemes(admin.client, projectId, run)).toEqual({
      ok: false,
      code: "conflict",
    });
    const { projectId: ready } = await researchedWithLateEmail();
    expect((await redrawThemes(admin.client, ready, run)).ok).toBe(true);
    expect(ran).toEqual([ready]);
  });
});
