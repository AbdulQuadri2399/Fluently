import { z } from "zod";
import { AiError, type AiClient } from "@/lib/ai/client";
import { costUsd, formatGbp, toGbp } from "@/lib/ai/cost";
import { questionsSchema } from "@/lib/ai/schemas";
import { fail, ok, type ActionResult, type ErrorCode } from "@/lib/actions/result";
import { currentMember } from "@/lib/projects/service";
import { getSettings, type WorkspaceSettings } from "@/lib/settings/service";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

// P1.8 research questions (AC32.1 to AC32.4, 04 D41). The objectives shape the questions; the
// questions steer every search and, later, the Research report (AC34.1).

type Client = SupabaseClient<Database>;

function mapError(code: string | undefined): ErrorCode {
  if (code === "42501") return "forbidden";
  return code === "22023" || code === "23514" ? "validation" : "unavailable";
}

export { MAX_QUESTIONS, MIN_QUESTIONS } from "./limits";
import { MAX_QUESTIONS, MIN_QUESTIONS } from "./limits";

export type ResearchQuestions = {
  questions: string[];
  /** Whether research has run with questions (so changing them marks it out of date, AC32.4). */
  researchRan: boolean;
  /** The member's "review before research runs" setting (AC32.2). */
  review: boolean;
  /** Rough cost of a research run, e.g. "£0.42" (AC32.3). */
  roughCost: string;
};

/** O39 listQuestions: the project's saved questions, the member's setting and a rough cost. */
export async function listQuestions(
  client: Client,
  projectId: string,
): Promise<ActionResult<ResearchQuestions>> {
  const me = await currentMember(client);
  if (!me) return fail("forbidden");
  const [{ data, error }, { data: runs }, settings, { data: member }] = await Promise.all([
    client.from("research_questions").select("text").eq("project_id", projectId).order("position"),
    client
      .from("stage_runs")
      .select("id")
      .eq("project_id", projectId)
      .eq("stage", "research")
      .in("status", ["succeeded", "partial"])
      .limit(1),
    getSettings(client),
    client.from("members").select("review_questions").eq("id", me.id).single(),
  ]);
  if (error) return fail(mapError(error.code));
  return ok({
    questions: (data ?? []).map((q) => q.text),
    researchRan: Boolean(runs?.length),
    review: member?.review_questions ?? true,
    roughCost: settings.ok ? roughResearchCost(settings.data) : "",
  });
}

const saveSchema = z.object({
  projectId: z.string().uuid(),
  questions: z.array(z.string().trim().min(3).max(300)).min(MIN_QUESTIONS).max(MAX_QUESTIONS),
  origin: z.enum(["ai", "human"]).default("human"),
});

/** O39 saveQuestions (AC32.1, AC32.4): replaces the list; research that ran on others goes out of date. */
export async function saveQuestions(
  client: Client,
  input: z.input<typeof saveSchema>,
): Promise<ActionResult> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return fail("validation");
  const { error } = await client.rpc("save_research_questions", {
    p_project: parsed.data.projectId,
    p_questions: parsed.data.questions,
    p_origin: parsed.data.origin,
  });
  return error ? fail(mapError(error.code)) : ok(undefined);
}

/** O39 setReviewQuestions (AC32.2): remembered for this member. */
export async function setReviewQuestions(client: Client, on: boolean): Promise<ActionResult> {
  const me = await currentMember(client);
  if (!me) return fail("forbidden");
  const { error } = await client.from("members").update({ review_questions: on }).eq("id", me.id);
  return error ? fail(mapError(error.code)) : ok(undefined);
}

const QUESTIONS_SYSTEM = `Write 3 to 6 research questions that would tell us why people do or don't do
the behaviour in the behavioural objective, and what would change it, in a way that serves the
business objective. Plain English, one sentence each, answerable from research (papers, market
reports, competitors, reviews and the client's own data).`;

/** O39 writeQuestions (AC32.1): the AI writes questions from the objectives and audience; not saved. */
export async function writeQuestions(
  client: Client,
  projectId: string,
  opts: { ai: AiClient },
): Promise<ActionResult<string[]>> {
  const me = await currentMember(client);
  if (!me) return fail("forbidden");
  const settings = await getSettings(client);
  if (!settings.ok) return fail("unavailable");
  const { data: intake } = await client
    .from("intakes")
    .select("business_objective, behavioural_objective, audience_context")
    .eq("project_id", projectId)
    .maybeSingle();
  if (!intake) return fail("not_found");
  try {
    const out = await opts.ai.generate({
      workspaceId: me.workspace_id,
      projectId,
      stage: "research",
      step: "questions",
      system: QUESTIONS_SYSTEM,
      prompt: `Business objective: ${intake.business_objective ?? ""}\nBehavioural objective: ${intake.behavioural_objective ?? ""}\nAudience: ${intake.audience_context ?? ""}`,
      schema: questionsSchema,
      settings: settings.data,
      input: {
        business: intake.business_objective ?? "",
        behavioural: intake.behavioural_objective ?? "",
      },
      maxTokens: 1000,
    });
    return ok(out.questions);
  } catch (e) {
    return fail(e instanceof AiError && e.code === "rate_limited" ? "rate_limited" : "unavailable");
  }
}

/**
 * AC32.3: a rough cost for one research run, from the research model's prices and a typical run's
 * size (questions, findings and themes calls, plus a handful of web searches). Shown as "about".
 */
export function roughResearchCost(settings: WorkspaceSettings): string {
  const model = settings.stageModels.research.model;
  const usd = costUsd(
    { model, inputTokens: 60_000, outputTokens: 14_000, webSearches: 12 },
    settings.modelPrices,
  );
  return formatGbp(toGbp(usd, settings.gbpPerUsd));
}
