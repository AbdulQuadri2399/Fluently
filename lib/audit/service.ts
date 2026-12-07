import "server-only";
import { emailsNeedingAudit } from "@/lib/report/auditFreshness";
import { fail, ok, type ActionResult } from "@/lib/actions/result";
import { startAuditReport, startEmailAudit } from "@/lib/jobs/run";
import { currentMember } from "@/lib/projects/service";
import { adminClient } from "@/lib/supabase/admin";
import type { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

export type AuditFinding = {
  id: string;
  part: "subject" | "preheader" | "hero" | "body" | "ctas" | "footer";
  lens: "structure" | "content" | "visual";
  verdict: "friction" | "working";
  principleKey: string | null;
  principleName: string | null;
  extra: boolean;
  outsideToolkit: boolean;
  strength: "High" | "Med" | "Low" | null;
  proofKind: "quote" | "image" | "measured";
  proofText: string;
  explanation: string;
};

export type EmailAuditView = {
  status: "running" | "done" | "failed";
  errorCode: string | null;
  shortlist: { key: string; name: string; extra: boolean }[];
  droppedCount: number;
  usedImage: boolean;
  usedMeasured: boolean;
  finishedAt: string | null;
  findings: AuditFinding[];
};

/** The latest quick audit of an email, read as the signed-in member (RLS applies). */
export async function getEmailAudit(
  client: Client,
  emailId: string,
): Promise<EmailAuditView | null> {
  const { data: audit } = await client
    .from("email_audits")
    .select("id, status, error_code, shortlist, dropped, used_image, used_measured, finished_at")
    .eq("email_id", emailId)
    .eq("depth", "quick")
    .maybeSingle();
  if (!audit) return null;
  const { data: rows } = await client
    .from("email_findings")
    .select("*")
    .eq("audit_id", audit.id)
    .order("position");
  return {
    status: audit.status as EmailAuditView["status"],
    errorCode: audit.error_code,
    shortlist: (audit.shortlist ?? []) as EmailAuditView["shortlist"],
    droppedCount: Array.isArray(audit.dropped) ? audit.dropped.length : 0,
    usedImage: audit.used_image,
    usedMeasured: audit.used_measured,
    finishedAt: audit.finished_at,
    findings: (rows ?? []).map((r) => ({
      id: r.id,
      part: r.part as AuditFinding["part"],
      lens: r.lens as AuditFinding["lens"],
      verdict: r.verdict as AuditFinding["verdict"],
      principleKey: r.principle_key,
      principleName: r.principle_name,
      extra: r.extra,
      outsideToolkit: r.outside_toolkit,
      strength: r.strength as AuditFinding["strength"],
      proofKind: r.proof_kind as AuditFinding["proofKind"],
      proofText: r.proof_text,
      explanation: r.explanation,
    })),
  };
}

/**
 * Starts the quick audit of one email (AC31.6, AC31.9: an email added later is audited alone).
 * The audit row is marked running straight away so the screen shows it at once; the job then runs
 * in the background.
 */
export async function startQuickAudit(
  client: Client,
  emailId: string,
  /** Replaceable in tests: how the background job is started. */
  launch: (emailId: string, startedBy: string | null) => void = startEmailAudit,
): Promise<ActionResult<{ started: true }>> {
  const me = await currentMember(client);
  if (!me) return fail("forbidden");
  // Members can only see emails in their own workspace.
  const { data: email } = await client
    .from("emails")
    .select("id, workspace_id, project_id")
    .eq("id", emailId)
    .maybeSingle();
  if (!email) return fail("not_found");
  const db = adminClient();
  const { data: current } = await db
    .from("email_audits")
    .select("id, status, updated_at")
    .eq("email_id", emailId)
    .eq("depth", "quick")
    .maybeSingle();
  // Already running (and not stuck for more than 10 minutes): don't start a second one.
  if (
    current?.status === "running" &&
    Date.now() - new Date(current.updated_at).getTime() < 10 * 60 * 1000
  )
    return ok({ started: true });
  const patch = {
    status: "running",
    error_code: null,
    started_by: me.id,
    finished_at: null,
  };
  if (current) await db.from("email_audits").update(patch).eq("id", current.id);
  else
    await db.from("email_audits").insert({
      ...patch,
      workspace_id: email.workspace_id,
      project_id: email.project_id,
      email_id: email.id,
      depth: "quick",
    });
  launch(emailId, me.id);
  return ok({ started: true });
}

/**
 * O42 buildAuditReport (P1.9, AC34.2): starts a full audit of every email in the project. Each
 * email's full audit is marked running straight away so the Audit tab shows progress at once;
 * the job then runs in the background. Needs finished research and at least one email.
 */
export async function buildAuditReport(
  client: Client,
  projectId: string,
  /** Replaceable in tests: how the background job is started. */
  launch: (
    projectId: string,
    startedBy: string | null,
    emailIds: string[],
  ) => void = startAuditReport,
): Promise<ActionResult<{ started: true }>> {
  const me = await currentMember(client);
  if (!me) return fail("forbidden");
  const { data: project } = await client
    .from("projects")
    .select("id, workspace_id")
    .eq("id", projectId)
    .maybeSingle();
  if (!project) return fail("not_found");
  const [{ data: emails }, { data: run }, { data: researchNodes }] = await Promise.all([
    client.from("emails").select("id, updated_at").eq("project_id", projectId),
    client
      .from("stage_runs")
      .select("id")
      .eq("project_id", projectId)
      .eq("stage", "research")
      .in("status", ["succeeded", "partial"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    client
      .from("nodes")
      .select("updated_at, type, data")
      .eq("project_id", projectId)
      .in("type", ["finding", "theme"])
      .is("deleted_at", null),
  ]);
  if (!run) return fail("conflict"); // research has not finished
  if (!emails?.length) return fail("conflict"); // no emails to audit
  const db = adminClient();
  const { data: current } = await db
    .from("email_audits")
    .select("id, email_id, depth, status, finished_at, updated_at, research_run_id")
    .eq("project_id", projectId);
  // Already running (and not stuck): don't start a second one.
  if (
    (current ?? []).some(
      (a) =>
        a.depth === "full" &&
        a.status === "running" &&
        Date.now() - new Date(a.updated_at).getTime() < 10 * 60 * 1000,
    )
  )
    return ok({ started: true });
  // P1.10 (AC31.9): audit only the emails whose full audit is missing or out of date, so an
  // email added late is analysed alone; when every audit is current, rebuild them all.
  const needing = emailsNeedingAudit({
    emails,
    audits: current ?? [],
    latestRunId: run.id,
    researchNodes: (researchNodes ?? []).filter(
      (n) => n.type === "theme" || (n.data as { origin?: string }).origin !== "friction",
    ),
  });
  const targets = needing.size ? emails.filter((e) => needing.has(e.id)) : emails;
  const full = (current ?? []).filter((a) => a.depth === "full");
  const byEmail = new Map(full.map((a) => [a.email_id, a.id]));
  const patch = { status: "running", error_code: null, started_by: me.id, finished_at: null };
  for (const e of targets) {
    const id = byEmail.get(e.id);
    if (id) await db.from("email_audits").update(patch).eq("id", id);
    else
      await db.from("email_audits").insert({
        ...patch,
        workspace_id: project.workspace_id,
        project_id: projectId,
        email_id: e.id,
        depth: "full",
      });
  }
  launch(
    projectId,
    me.id,
    targets.map((e) => e.id),
  );
  return ok({ started: true });
}
