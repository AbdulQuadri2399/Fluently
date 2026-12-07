import type { SupabaseClient } from "@supabase/supabase-js";
import { cardRefs } from "@/lib/canvas/refs";
import type { Database } from "@/lib/supabase/database.types";
import { getReport, type Report } from "./model";

type Client = SupabaseClient<Database>;

export type Objective = "behavioural" | "business" | "both";

export type AuditIssue = {
  id: string;
  emailId: string;
  emailSubject: string;
  part: "subject" | "preheader" | "hero" | "body" | "ctas" | "footer";
  lens: "structure" | "content" | "visual";
  verdict: "friction" | "working";
  objective: Objective | null;
  /** The toolkit lens; null when no principle covers it (shown apart). */
  toolkit: { name: string; strength: "High" | "Med" | "Low" | null; extra: boolean } | null;
  /** The research lens; null when the research says nothing about it. */
  research: {
    ref: string | null;
    text: string;
    stance: "agrees" | "conflicts";
    note: string | null;
  } | null;
  proofKind: "quote" | "image" | "measured";
  proofText: string;
  explanation: string;
};

export type AuditThemeGroup = {
  id: string;
  ref: string | null;
  title: string;
  issues: AuditIssue[];
};

export type AuditState = "notYet" | "needsEmails" | "notBuilt" | "building" | "built";

export type AuditReport = {
  state: AuditState;
  project: Report["project"];
  objectives: Report["objectives"];
  ethics: Report["ethics"];
  emails: { id: string; subject: string; status: "running" | "done" | "failed" | null }[];
  /** AC34.5: the research or an email changed after the report was built. */
  outOfDate: boolean;
  builtAt: string | null;
  summary: { emails: number; issues: number; friction: number; working: number; themes: number };
  themes: AuditThemeGroup[];
  /** Toolkit issues whose research lens points at no theme. */
  unthemed: AuditIssue[];
  measured: AuditIssue[];
  outsideToolkit: AuditIssue[];
};

/** Running for more than 10 minutes counts as stuck, so it can be started again. */
const STUCK_MS = 10 * 60 * 1000;

/**
 * O41 getAuditReport (P1.9, AC34.2, AC34.5): the Audit report, built fresh on every open from the
 * emails' full audits and the research cards they cite. Read as the signed-in member (RLS applies).
 * Issues sit under the theme their research lens points to (a cited theme, or the theme of a cited
 * finding), in the themes' order; measured facts and problems outside the toolkit sit apart.
 */
export async function getAuditReport(
  client: Client,
  projectId: string,
): Promise<AuditReport | null> {
  const base = await getReport(client, projectId);
  if (!base) return null;
  const [{ data: emails }, { data: audits }, { data: nodes }, { data: run }] = await Promise.all([
    client
      .from("emails")
      .select("id, subject, updated_at")
      .eq("project_id", projectId)
      .order("created_at"),
    client
      .from("email_audits")
      .select("id, email_id, depth, status, finished_at, updated_at, research_run_id")
      .eq("project_id", projectId),
    client
      .from("nodes")
      .select("id, type, title, data, stale, sort_order, created_at, updated_at")
      .eq("project_id", projectId)
      .is("deleted_at", null),
    client
      .from("stage_runs")
      .select("id")
      .eq("project_id", projectId)
      .eq("stage", "research")
      .in("status", ["succeeded", "partial"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  const all = nodes ?? [];
  const refs = cardRefs(
    all.map((n) => ({
      id: n.id,
      type: n.type,
      sortOrder: n.sort_order,
      createdAt: n.created_at,
      data: n.data,
    })),
  );
  const byId = new Map(all.map((n) => [n.id, n]));
  const full = new Map(
    (audits ?? []).filter((a) => a.depth === "full").map((a) => [a.email_id, a]),
  );
  const quick = new Map(
    (audits ?? []).filter((a) => a.depth === "quick").map((a) => [a.email_id, a]),
  );
  const emailList = (emails ?? []).map((e) => {
    const a = full.get(e.id);
    let status = (a?.status ?? null) as AuditReport["emails"][number]["status"];
    if (status === "running" && Date.now() - new Date(a!.updated_at).getTime() > STUCK_MS)
      status = "failed";
    return { id: e.id, subject: e.subject, status };
  });
  const researchReady = Boolean(run) && base.ready;

  let state: AuditState;
  if (!researchReady) state = "notYet";
  else if (!emailList.length) state = "needsEmails";
  else if (emailList.some((e) => e.status === "running")) state = "building";
  else if (emailList.some((e) => e.status === "done")) state = "built";
  else state = "notBuilt";

  const done = (audits ?? []).filter((a) => a.depth === "full" && a.status === "done");
  const builtAt = done.length ? done.map((a) => a.finished_at ?? a.updated_at).sort()[0]! : null;

  // AC34.5: research changes (a newer run, a finding or theme changed after the build; a theme
  // already marked stale when an email was added doesn't count, or a rebuild could never clear it) and email changes (the
  // email, its quick audit, or an email with no full audit yet) make the Audit report out of date.
  const after = (t: string | null | undefined, than: string | null | undefined) =>
    Boolean(t && than && Date.parse(t) > Date.parse(than));
  const researchNodes = all.filter(
    (n) =>
      n.type === "theme" ||
      (n.type === "finding" && (n.data as { origin?: string }).origin !== "friction"),
  );
  const outOfDate =
    state === "built" &&
    (done.some((a) => a.research_run_id !== (run?.id ?? null)) ||
      researchNodes.some((n) => after(n.updated_at, builtAt)) ||
      (emails ?? []).some((e) => {
        const a = full.get(e.id);
        if (!a || a.status !== "done") return true;
        const at = a.finished_at ?? a.updated_at;
        return after(e.updated_at, at) || after(quick.get(e.id)?.finished_at, at);
      }));

  const doneIds = done.map((a) => a.id);
  const { data: rows } = doneIds.length
    ? await client.from("email_findings").select("*").in("audit_id", doneIds).order("position")
    : { data: [] };
  const subjectOf = new Map(emailList.map((e) => [e.id, e.subject]));
  const emailOrder = new Map(emailList.map((e, i) => [e.id, i]));
  const sorted = [...(rows ?? [])].sort(
    (a, b) =>
      (emailOrder.get(a.email_id) ?? 0) - (emailOrder.get(b.email_id) ?? 0) ||
      a.position - b.position,
  );
  const issues = sorted.map((r) => {
    const cited = r.research_node_id ? byId.get(r.research_node_id) : undefined;
    const issue: AuditIssue = {
      id: r.id,
      emailId: r.email_id,
      emailSubject: subjectOf.get(r.email_id) ?? "",
      part: r.part as AuditIssue["part"],
      lens: r.lens as AuditIssue["lens"],
      verdict: r.verdict as AuditIssue["verdict"],
      objective: (r.objective as Objective | null) ?? null,
      toolkit: r.outside_toolkit
        ? null
        : {
            name: r.principle_name ?? r.principle_key ?? "",
            strength: r.strength as "High" | "Med" | "Low" | null,
            extra: r.extra,
          },
      research:
        cited && (r.research_stance === "agrees" || r.research_stance === "conflicts")
          ? {
              ref: refs.get(cited.id) ?? null,
              text: cited.title,
              stance: r.research_stance,
              note: r.research_note,
            }
          : null,
      proofKind: r.proof_kind as AuditIssue["proofKind"],
      proofText: r.proof_text,
      explanation: r.explanation,
    };
    return {
      issue,
      themeId: r.theme_node_id && byId.has(r.theme_node_id) ? r.theme_node_id : null,
    };
  });

  const measured = issues.filter((x) => x.issue.proofKind === "measured").map((x) => x.issue);
  const outsideToolkit = issues
    .filter((x) => x.issue.proofKind !== "measured" && !x.issue.toolkit)
    .map((x) => x.issue);
  const toolkitIssues = issues.filter((x) => x.issue.toolkit);
  const themes: AuditThemeGroup[] = all
    .filter((n) => n.type === "theme")
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
    .map((t) => ({
      id: t.id,
      ref: refs.get(t.id) ?? null,
      title: t.title,
      issues: toolkitIssues.filter((x) => x.themeId === t.id).map((x) => x.issue),
    }))
    .filter((g) => g.issues.length);
  const unthemed = toolkitIssues.filter((x) => !x.themeId).map((x) => x.issue);
  const counted = issues.map((x) => x.issue);

  return {
    state,
    project: base.project,
    objectives: base.objectives,
    ethics: base.ethics,
    emails: emailList,
    outOfDate,
    builtAt,
    summary: {
      emails: new Set(counted.map((i) => i.emailId)).size,
      issues: counted.length,
      friction: counted.filter((i) => i.verdict === "friction").length,
      working: counted.filter((i) => i.verdict === "working").length,
      themes: themes.length,
    },
    themes,
    unthemed,
    measured,
    outsideToolkit,
  };
}
