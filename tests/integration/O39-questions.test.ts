import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { projectWithBrief } from "../helpers/brief";
import { adminClient, createIsolatedAdmin } from "../helpers/supabase";
import { FakeAiClient } from "@/lib/ai/fake";
import { approveObjectives } from "@/lib/intake/approve";
import { ethicsGate } from "@/lib/jobs/ethics";
import { runResearch } from "@/lib/jobs/research";
import {
  listQuestions,
  saveQuestions,
  setReviewQuestions,
  writeQuestions,
} from "@/lib/research/questions";
import { startStage } from "@/lib/stages/service";
import { saveToolkitVersion } from "@/lib/toolkit/service";

// O39 research questions (AC32.1 to AC32.4, 04 D41).
describe("O39 research questions", () => {
  let admin: Awaited<ReturnType<typeof createIsolatedAdmin>>;
  const db = adminClient() as never;
  const ai = new FakeAiClient(async () => undefined);
  const Q = [
    "Where in the journey do people stop before uploading their ID?",
    "What makes the photo step feel like effort?",
    "What would make people finish on day one?",
  ];

  beforeAll(async () => {
    admin = await createIsolatedAdmin();
    const saved = await saveToolkitVersion(admin.client, {
      fileName: "t.csv",
      content: readFileSync("fixtures/toolkit/sample-toolkit.csv", "utf8"),
    });
    if (!saved.ok) throw new Error(saved.code);
  });

  async function readyProject() {
    const projectId = await projectWithBrief(admin.client, {
      audience_context: "People abandon the ID photo step",
    });
    const approved = await approveObjectives(admin.client, projectId);
    if (!approved.ok) throw new Error(approved.code);
    await ethicsGate(db, ai, approved.data.stageRunId);
    return projectId;
  }

  it("AC32.1: the AI writes 3 or more questions from the objectives; nothing is saved until the member does", async () => {
    const projectId = await readyProject();
    const res = await writeQuestions(admin.client, projectId, { ai });
    expect(res.ok && res.data.length).toBeGreaterThanOrEqual(3);
    const listed = await listQuestions(admin.client, projectId);
    expect(listed.ok && listed.data.questions).toEqual([]);
  });

  it("AC32.1: 3 to 8 questions, saved in order, replacing the list; blank lines dropped", async () => {
    const projectId = await readyProject();
    expect((await saveQuestions(admin.client, { projectId, questions: Q.slice(0, 2) })).ok).toBe(
      false,
    );
    expect(
      (await saveQuestions(admin.client, { projectId, questions: Array(9).fill("A question?") }))
        .ok,
    ).toBe(false);
    expect((await saveQuestions(admin.client, { projectId, questions: [...Q].reverse() })).ok).toBe(
      true,
    );
    expect((await saveQuestions(admin.client, { projectId, questions: Q })).ok).toBe(true);
    const listed = await listQuestions(admin.client, projectId);
    if (!listed.ok) throw new Error(listed.code);
    expect(listed.data.questions).toEqual(Q);
    expect(listed.data.researchRan).toBe(false);
    expect(listed.data.roughCost).toMatch(/^(£\d+\.\d\d|<£0\.01)$/);
  });

  it("AC32.2: the review setting is on by default and remembered for the member", async () => {
    const projectId = await readyProject();
    let listed = await listQuestions(admin.client, projectId);
    expect(listed.ok && listed.data.review).toBe(true);
    expect((await setReviewQuestions(admin.client, false)).ok).toBe(true);
    listed = await listQuestions(admin.client, projectId);
    expect(listed.ok && listed.data.review).toBe(false);
    await setReviewQuestions(admin.client, true);
  });

  it("the run uses the saved questions; changing them afterwards marks the research out of date (AC32.4)", async () => {
    const projectId = await readyProject();
    expect((await saveQuestions(admin.client, { projectId, questions: Q })).ok).toBe(true);
    const run = await startStage(admin.client, projectId, "research");
    if (!run.ok) throw new Error(run.code);
    const { data: started } = await adminClient()
      .from("stage_runs")
      .select("questions")
      .eq("id", run.data.stageRunId)
      .single();
    expect(started!.questions).toEqual(Q);
    await runResearch(db, run.data.stageRunId);
    const staleCount = async () =>
      (
        await adminClient()
          .from("nodes")
          .select("id")
          .eq("project_id", projectId)
          .eq("stage", "research")
          .eq("stale", true)
          .is("deleted_at", null)
      ).data!.length;
    expect(await staleCount()).toBe(0);
    // Saving the same questions changes nothing.
    await saveQuestions(admin.client, { projectId, questions: Q });
    expect(await staleCount()).toBe(0);
    const listed = await listQuestions(admin.client, projectId);
    expect(listed.ok && listed.data.researchRan).toBe(true);
    await saveQuestions(admin.client, {
      projectId,
      questions: [...Q, "Who do people ask for help?"],
    });
    expect(await staleCount()).toBeGreaterThan(0);
  });

  it("with no saved questions, research writes its own and keeps them on the project", async () => {
    const projectId = await readyProject();
    const run = await startStage(admin.client, projectId, "research");
    if (!run.ok) throw new Error(run.code);
    await runResearch(db, run.data.stageRunId);
    const listed = await listQuestions(admin.client, projectId);
    expect(listed.ok && listed.data.questions.length).toBeGreaterThanOrEqual(3);
  });
});
