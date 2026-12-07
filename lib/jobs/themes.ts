import type { SupabaseClient } from "@supabase/supabase-js";
import type { AiClient } from "@/lib/ai/client";
import {
  DEFAULT_MODEL_PRICES,
  DEFAULT_STAGE_MODELS,
  type ModelPrices,
  type StageModels,
} from "@/lib/ai/models";
import { themesSchema } from "@/lib/ai/schemas";
import { combineKinds, type EvidenceKind } from "@/lib/research/evidenceKind";
import { confidence, type SourceType } from "@/lib/rules/confidence";
import type { Database } from "@/lib/supabase/database.types";
import { brief } from "./emailAudit";

type Db = SupabaseClient<Database>;

const SYSTEM = `You group a behavioural design project's findings into themes: patterns in the evidence.
The findings are research findings and friction findings from the client's emails. Put a friction finding under the theme it is evidence for, beside the research that explains it, rather than in a theme of its own when one fits.
Every theme needs at least one finding (by index). Write each title as a plain statement of the pattern, and a one or two sentence summary.`;

export type ThemesResult = { themes: number; findings: number; linked: number };

/**
 * J9 (P1.10, AC33.3, AC31.9): draws the themes again from the findings that exist now (research
 * findings and the emails' friction findings) without searching again. AI-made themes are
 * replaced; themes people wrote or edited stay. Each new theme links to its findings, and its
 * strength uses the same rule as research themes (AC12.11). The Audit report then shows as out
 * of date, because its themes changed (D53).
 */
export async function runThemes(
  db: Db,
  ai: AiClient,
  opts: { projectId: string; startedBy?: string | null },
): Promise<ThemesResult> {
  const { data: project } = await db
    .from("projects")
    .select("id, workspace_id")
    .eq("id", opts.projectId)
    .single();
  if (!project) throw new Error(`project ${opts.projectId} not found`);

  const [{ data: findings }, { data: sources }, { data: intake }, { data: ws }] = await Promise.all(
    [
      db
        .from("nodes")
        .select("id, title, data")
        .eq("project_id", project.id)
        .eq("type", "finding")
        .is("deleted_at", null)
        .order("sort_order"),
      db.from("sources").select("id, handle, source_type").eq("project_id", project.id),
      db.from("intakes").select("*").eq("project_id", project.id).maybeSingle(),
      db
        .from("workspaces")
        .select("stage_models, model_prices")
        .eq("id", project.workspace_id)
        .single(),
    ],
  );
  const list = (findings ?? []).map((n) => {
    const d = n.data as {
      sources?: string[];
      aiInference?: boolean;
      stance?: string;
      evidenceKind?: EvidenceKind;
      origin?: string;
    };
    return {
      id: n.id,
      text: n.title,
      handles: d.sources ?? [],
      aiInference: Boolean(d.aiInference),
      friction: d.origin === "friction",
      contradicts: d.stance === "contradicts" && d.origin !== "friction",
      evidenceKind: d.evidenceKind,
    };
  });
  if (!list.length) return { themes: 0, findings: 0, linked: 0 };

  const settings = {
    stageModels: { ...DEFAULT_STAGE_MODELS, ...((ws?.stage_models ?? {}) as Partial<StageModels>) },
    modelPrices: { ...DEFAULT_MODEL_PRICES, ...((ws?.model_prices ?? {}) as Partial<ModelPrices>) },
  };
  const out = await ai.generate({
    workspaceId: project.workspace_id,
    projectId: project.id,
    stage: "research",
    step: "themes",
    system: SYSTEM,
    prompt: `Brief: ${brief(intake ?? null)}\n\nFindings:\n${list
      .map((f, i) => `${i}. ${f.friction ? "[email friction] " : ""}${f.text}`)
      .join("\n")}`,
    schema: themesSchema,
    settings,
    input: { findings: list.map((f) => ({ text: f.text, friction: f.friction })) },
    maxTokens: 4000,
  });

  // Replace AI-made themes only; a theme a person wrote or edited stays (AC24.x).
  const now = new Date().toISOString();
  await db
    .from("nodes")
    .update({ deleted_at: now })
    .eq("project_id", project.id)
    .eq("type", "theme")
    .eq("provenance", "ai")
    .is("deleted_at", null);

  const typeOf = new Map((sources ?? []).map((s) => [s.handle, s.source_type as SourceType]));
  const idOf = new Map((sources ?? []).map((s) => [s.handle, s.id]));
  const linkedIds = new Set<string>();
  let made = 0;
  for (const [i, t] of out.themes.entries()) {
    const linked = [...new Set(t.findings)]
      .map((f) => list[f])
      .filter((f): f is (typeof list)[number] => Boolean(f));
    if (!linked.length) continue;
    const handles = [...new Set(linked.flatMap((f) => f.handles))];
    const strength = confidence({
      sources: handles.map((h) => ({ id: idOf.get(h) ?? h, type: typeOf.get(h) ?? "desk" })),
      aiInference: linked.some((f) => f.aiInference),
      contradicts: linked.some((f) => f.contradicts),
    });
    const kind = combineKinds(linked.map((f) => f.evidenceKind));
    const { data: node } = await db
      .from("nodes")
      .insert({
        workspace_id: project.workspace_id,
        project_id: project.id,
        type: "theme",
        stage: "research",
        title: t.title,
        data: {
          summary: t.summary,
          confidenceReason: strength.reason,
          sourceCount: handles.length,
          ...(kind ? { evidenceKind: kind } : {}),
        },
        confidence: strength.level,
        provenance: "ai",
        sort_order: i,
        model: settings.stageModels.research.model,
        created_by: opts.startedBy ?? null,
      })
      .select("id")
      .single();
    if (!node) continue;
    made++;
    for (const f of linked) linkedIds.add(f.id);
    await db.from("edges").insert(
      linked.map((f) => ({
        workspace_id: project.workspace_id,
        project_id: project.id,
        from_id: f.id,
        to_id: node.id,
      })),
    );
  }
  // The themes are current again (AC31.9 marked them out of date when an email arrived).
  await db
    .from("nodes")
    .update({ stale: false })
    .eq("project_id", project.id)
    .eq("type", "theme")
    .is("deleted_at", null);
  return { themes: made, findings: list.length, linked: linkedIds.size };
}
