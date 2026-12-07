import "server-only";
import { fail, ok, type ActionResult } from "@/lib/actions/result";
import { getAiClient } from "@/lib/ai";
import { AiError } from "@/lib/ai/client";
import { runThemes, type ThemesResult } from "@/lib/jobs/themes";
import { currentMember } from "@/lib/projects/service";
import { adminClient } from "@/lib/supabase/admin";
import type { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

/**
 * O43 redrawThemes (P1.10, AC33.3, AC31.9): draws the themes again from the findings there are
 * now, including friction from emails added after research, without searching again. One AI
 * call, so it runs while the member waits. Needs finished research and no research running.
 */
export async function redrawThemes(
  client: Client,
  projectId: string,
  run: (projectId: string, startedBy: string) => Promise<ThemesResult> = (p, by) =>
    runThemes(adminClient(), getAiClient(), { projectId: p, startedBy: by }),
): Promise<ActionResult<ThemesResult>> {
  const me = await currentMember(client);
  if (!me) return fail("forbidden");
  // RLS: only members of the project's workspace can see it.
  const { data: project } = await client
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .maybeSingle();
  if (!project) return fail("not_found");
  const { data: runs } = await client
    .from("stage_runs")
    .select("status")
    .eq("project_id", projectId)
    .eq("stage", "research")
    .order("created_at", { ascending: false })
    .limit(1);
  const latest = runs?.[0]?.status;
  if (latest !== "succeeded" && latest !== "partial") return fail("conflict");
  try {
    return ok(await run(projectId, me.id));
  } catch (e) {
    console.error("redrawThemes failed", projectId, e);
    return fail(e instanceof AiError && e.code === "rate_limited" ? "rate_limited" : "unavailable");
  }
}
