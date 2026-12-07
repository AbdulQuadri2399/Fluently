import type { SupabaseClient } from "@supabase/supabase-js";
import { measuredFindings } from "@/lib/audit/measuredFindings";
import { emailText, normalise, quoteFound } from "@/lib/audit/quoteCheck";
import { shortlist } from "@/lib/audit/shortlist";
import { principleStrength } from "@/lib/audit/strength";
import { AiError, type AiClient } from "@/lib/ai/client";
import {
  DEFAULT_MODEL_PRICES,
  DEFAULT_STAGE_MODELS,
  type ModelPrices,
  type StageModels,
} from "@/lib/ai/models";
import { EMAIL_PARTS, auditReportSchema } from "@/lib/ai/schemas";
import { cardRefs } from "@/lib/canvas/refs";
import { splitEmail } from "@/lib/email/parts";
import type { Database } from "@/lib/supabase/database.types";
import {
  MAX_EXTRA_PRINCIPLES,
  brief,
  describePrinciple,
  loadPrinciples,
  loadRender,
  type DroppedFinding,
} from "./emailAudit";

type Db = SupabaseClient<Database>;
type FindingInsert = Database["public"]["Tables"]["email_findings"]["Insert"];

const SYSTEM = `You audit one marketing email for a behavioural design agency, against two objectives: the behavioural objective (what people should do) and the business objective (what the client needs).
Use only the toolkit principles you are given, and the research the team has already done.
Look through three lenses: structure (order, length, where things sit), content (the words) and visual (colours, images, layout).
Work through six parts: subject, preheader, hero, body, ctas, footer.
For each issue give: the part, the lens, a verdict (friction = it gets in the way; working = it helps), which objective it bears on (behavioural, business or both), one principle key from the list (or null for a real problem no principle covers), and proof.
Proof is a quote copied exactly from the email's words (kind "quote"), or for the visual lens only, the name of a part you can see in the picture (kind "image"). Never invent or paraphrase a quote.
Then the research lens: cite the one research finding or theme that bears on it most, by its reference number exactly as listed (F1, T2), say whether it agrees with your verdict or conflicts with it, and in one sentence why. If no research bears on it, use ref null and stance "none". Never cite a number that is not listed.
Be specific and brief. Report what is working as well as what is not. Do not score impact.`;

/** The research the audit can cite: research findings and themes, with their card numbers. */
async function loadResearch(db: Db, projectId: string) {
  const [{ data: nodes }, { data: edges }, { data: run }] = await Promise.all([
    db
      .from("nodes")
      .select("id, type, title, data, sort_order, created_at")
      .eq("project_id", projectId)
      .is("deleted_at", null),
    db.from("edges").select("from_id, to_id").eq("project_id", projectId),
    db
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
  const research = all.filter(
    (n) =>
      n.type === "theme" ||
      (n.type === "finding" && (n.data as { origin?: string }).origin !== "friction"),
  );
  const themeIds = new Set(all.filter((n) => n.type === "theme").map((n) => n.id));
  const themeOf = new Map<string, string>();
  for (const e of edges ?? [])
    if (themeIds.has(e.to_id) && !themeOf.has(e.from_id)) themeOf.set(e.from_id, e.to_id);
  const byRef = new Map<string, { id: string; themeId: string | null }>();
  const lines: string[] = [];
  for (const n of research) {
    const ref = refs.get(n.id);
    if (!ref) continue;
    const isTheme = n.type === "theme";
    byRef.set(ref, { id: n.id, themeId: isTheme ? n.id : (themeOf.get(n.id) ?? null) });
    const summary = isTheme ? (n.data as { summary?: string }).summary : "";
    lines.push(`${ref}: ${n.title}${summary ? ` (${summary})` : ""}`);
  }
  lines.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return { runId: run?.id ?? null, byRef, lines };
}

export type AuditReportResult = {
  emails: number;
  done: number;
  failed: number;
};

/**
 * J10 audit report (P1.9, AC34.2, 04 D53): every email in the project audited again against both
 * objectives, each issue with the toolkit lens and the research lens. Runs with the service role;
 * every query is scoped to the project. Code checks each quote, principle and research reference;
 * a reference the model made up is dropped (the issue stays, with no research lens). Each email
 * has one full audit (depth 'full') that a re-run replaces; the quick audit is left as it is.
 */
export async function runAuditReport(
  db: Db,
  ai: AiClient,
  opts: { projectId: string; startedBy?: string | null; emailIds?: string[] },
): Promise<AuditReportResult> {
  const { data: project } = await db
    .from("projects")
    .select("id, workspace_id, toolkit_version_id")
    .eq("id", opts.projectId)
    .single();
  if (!project) throw new Error(`project ${opts.projectId} not found`);
  let q = db.from("emails").select("*").eq("project_id", project.id).order("created_at");
  if (opts.emailIds?.length) q = q.in("id", opts.emailIds);
  const { data: emails } = await q;

  const [{ data: intake }, { data: ws }, principles, research] = await Promise.all([
    db.from("intakes").select("*").eq("project_id", project.id).maybeSingle(),
    db
      .from("workspaces")
      .select("stage_models, model_prices")
      .eq("id", project.workspace_id)
      .single(),
    loadPrinciples(db, project.workspace_id, project.toolkit_version_id),
    loadResearch(db, project.id),
  ]);
  const settings = {
    stageModels: { ...DEFAULT_STAGE_MODELS, ...((ws?.stage_models ?? {}) as Partial<StageModels>) },
    modelPrices: { ...DEFAULT_MODEL_PRICES, ...((ws?.model_prices ?? {}) as Partial<ModelPrices>) },
  };
  const result: AuditReportResult = { emails: emails?.length ?? 0, done: 0, failed: 0 };
  for (const email of emails ?? []) {
    const ok = await auditOne(db, ai, {
      email,
      intake,
      principles,
      research,
      settings,
      startedBy: opts.startedBy ?? null,
    });
    if (ok) result.done++;
    else result.failed++;
  }
  return result;
}

async function auditOne(
  db: Db,
  ai: AiClient,
  ctx: {
    email: Database["public"]["Tables"]["emails"]["Row"];
    intake: Database["public"]["Tables"]["intakes"]["Row"] | null;
    principles: Awaited<ReturnType<typeof loadPrinciples>>;
    research: Awaited<ReturnType<typeof loadResearch>>;
    settings: { stageModels: StageModels; modelPrices: ModelPrices };
    startedBy: string | null;
  },
): Promise<boolean> {
  const { email, intake, principles, research } = ctx;
  const now = () => new Date().toISOString();
  const { data: existing } = await db
    .from("email_audits")
    .select("id")
    .eq("email_id", email.id)
    .eq("depth", "full")
    .maybeSingle();
  const base = {
    workspace_id: email.workspace_id,
    project_id: email.project_id,
    email_id: email.id,
    depth: "full",
    status: "running",
    shortlist: [],
    dropped: [],
    used_image: false,
    used_measured: false,
    error_code: null,
    started_by: ctx.startedBy,
    finished_at: null,
    research_run_id: research.runId,
  };
  let auditId = existing?.id;
  if (auditId) {
    await db.from("email_findings").delete().eq("audit_id", auditId);
    await db.from("email_audits").update(base).eq("id", auditId);
  } else {
    const { data: created, error } = await db
      .from("email_audits")
      .insert(base)
      .select("id")
      .single();
    if (error || !created) return false;
    auditId = created.id;
  }
  const fail = async (code: string) => {
    await db
      .from("email_audits")
      .update({ status: "failed", error_code: code, finished_at: now() })
      .eq("id", auditId!);
    return false;
  };
  if (!principles.length) return fail("no_toolkit");

  const parts = splitEmail(email.html, email.subject);
  const render = await loadRender(db, email.id, email.images_loaded);
  const chosen = shortlist(principles, {
    behaviouralObjective: intake?.behavioural_objective ?? "",
    businessObjective: intake?.business_objective ?? "",
    audience: intake?.audience_context ?? "",
    sector: intake?.sector === "Other" ? (intake?.sector_other ?? "") : (intake?.sector ?? ""),
    emailHints: [
      "subject line",
      parts.ctas.length ? "button call to action" : "",
      parts.preheader ? "preheader" : "",
      parts.footer.hasUnsubscribe ? "unsubscribe" : "",
    ],
  });
  const byKey = new Map(principles.map((p) => [p.principleKey, p]));
  const onList = new Set(chosen.map((p) => p.principleKey));
  const prompt = [
    brief(intake),
    "",
    "Toolkit principles to audit against:",
    chosen.map(describePrinciple).join("\n"),
    "",
    "Research the team has done (cite by number):",
    research.lines.length ? research.lines.join("\n") : "(no research yet)",
    "",
    `Subject line: ${email.subject}`,
    `Preheader: ${parts.preheader ?? "(none)"}`,
    `Hero: ${parts.hero.text}`,
    `Body: ${parts.body.text.slice(0, 6000)}`,
    `Calls to action: ${parts.ctas.map((c) => `${c.text} (${c.kind})`).join("; ") || "(none)"}`,
    `Footer: ${parts.footer.text.slice(0, 800)}${parts.footer.hasUnsubscribe ? "" : " (no unsubscribe link)"}`,
    render.image
      ? "A phone-width picture of the email is attached: use it for the visual lens."
      : "No picture is attached, so give no visual issues that rest on the image.",
  ].join("\n");

  let out;
  try {
    out = await ai.generate({
      workspaceId: email.workspace_id,
      projectId: email.project_id,
      stage: "research",
      step: "audit_report",
      system: SYSTEM,
      prompt,
      schema: auditReportSchema,
      settings: ctx.settings,
      images: render.image ? [render.image] : undefined,
      input: {
        subject: email.subject,
        ctas: parts.ctas.map((c) => c.text),
        links: parts.links.map((l) => l.text),
        bodyStart: parts.body.text.split(/\s+/).slice(0, 8).join(" "),
        shortlist: chosen.map((p) => p.principleKey),
        hasImage: Boolean(render.image),
        refs: [...research.byRef.keys()],
      },
    });
  } catch (e) {
    return fail(e instanceof AiError ? e.code : "crashed");
  }

  // Code checks everything the model said (AC31.7, AC33.2).
  const haystack = `${emailText(email)} ${normalise(parts.text)}`;
  const dropped: DroppedFinding[] = [];
  const extras = new Set<string>();
  const kept: FindingInsert[] = [];
  const common = {
    workspace_id: email.workspace_id,
    project_id: email.project_id,
    email_id: email.id,
    audit_id: auditId!,
  };
  for (const f of out.issues) {
    const drop = (reason: DroppedFinding["reason"]) =>
      dropped.push({ reason, part: f.part, text: f.proof.text, principleKey: f.principleKey });
    if (f.proof.kind === "quote" && !quoteFound(f.proof.text, haystack)) {
      drop("quote_rejected");
      continue;
    }
    if (f.proof.kind === "image" && (f.lens !== "visual" || !render.image)) {
      drop(render.image ? "bad_proof" : "image_not_available");
      continue;
    }
    const principle = f.principleKey ? byKey.get(f.principleKey) : undefined;
    if (f.principleKey && !principle) {
      drop("unknown_principle");
      continue;
    }
    let extra = false;
    if (principle && !onList.has(principle.principleKey)) {
      if (!extras.has(principle.principleKey) && extras.size >= MAX_EXTRA_PRINCIPLES) {
        drop("too_many_extras");
        continue;
      }
      extras.add(principle.principleKey);
      extra = true;
    }
    // The research lens: only a listed reference counts; a made-up one is dropped, the issue kept.
    const cited = f.research.ref ? research.byRef.get(f.research.ref.trim()) : undefined;
    if (f.research.ref && !cited) drop("unknown_ref");
    kept.push({
      ...common,
      part: f.part,
      lens: f.lens,
      verdict: f.verdict,
      objective: f.objective,
      principle_key: principle?.principleKey ?? null,
      principle_name: principle?.name ?? null,
      extra,
      outside_toolkit: !principle,
      strength: principle
        ? principleStrength({
            evidenceLevel: principle.evidenceLevel,
            linkToPaper: principle.linkToPaper,
          })
        : null,
      proof_kind: f.proof.kind,
      proof_text: f.proof.text,
      explanation: f.explanation,
      research_node_id: cited?.id ?? null,
      research_stance: cited && f.research.stance !== "none" ? f.research.stance : "none",
      research_note: cited && f.research.stance !== "none" ? f.research.note || null : null,
      theme_node_id: cited?.themeId ?? null,
    });
  }
  const partOrder = (part: string) => EMAIL_PARTS.indexOf(part as (typeof EMAIL_PARTS)[number]);
  kept.sort(
    (a, b) =>
      Number(a.outside_toolkit) - Number(b.outside_toolkit) ||
      partOrder(a.part) - partOrder(b.part),
  );
  // Measured facts are shown apart (AC34.2); they carry no research lens.
  if (render.measured)
    for (const m of measuredFindings(render.measured))
      kept.push({
        ...common,
        part: m.part,
        lens: m.lens,
        verdict: m.verdict,
        principle_key: null,
        principle_name: null,
        extra: false,
        outside_toolkit: true,
        strength: null,
        proof_kind: "measured",
        proof_text: m.proofText,
        explanation: m.explanation,
        research_stance: "none",
      });
  if (kept.length) {
    const { error } = await db
      .from("email_findings")
      .insert(kept.map((k, i) => ({ ...k, position: i })));
    if (error) return fail("crashed");
  }
  await db
    .from("email_audits")
    .update({
      status: "done",
      finished_at: now(),
      shortlist: [
        ...chosen.map((p) => ({ key: p.principleKey, name: p.name, extra: false })),
        ...[...extras].map((k) => ({ key: k, name: byKey.get(k)!.name, extra: true })),
      ],
      dropped:
        dropped as unknown as Database["public"]["Tables"]["email_audits"]["Update"]["dropped"],
      used_image: Boolean(render.image),
      used_measured: Boolean(render.measured),
    })
    .eq("id", auditId!);
  return true;
}
