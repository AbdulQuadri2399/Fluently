import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, createIsolatedUser, sql } from "../helpers/supabase";

// research_questions (AC32.1, 04 D41): members of the workspace read and change their project's
// questions; other workspaces and signed-out visitors see and touch nothing. Members change only
// their own "review questions" setting (AC32.2).
const db = sql();
afterAll(() => db.end());

describe("RLS research_questions", () => {
  let a: Awaited<ReturnType<typeof createIsolatedUser>>;
  let b: Awaited<ReturnType<typeof createIsolatedUser>>;
  let projectId: string;

  beforeAll(async () => {
    a = await createIsolatedUser();
    b = await createIsolatedUser();
    const p = await a.client
      .from("projects")
      .insert({
        workspace_id: a.workspaceId,
        name: "Questions RLS",
        mode: "new",
        channel: "email",
        created_by: a.id,
        updated_by: a.id,
      })
      .select("id")
      .single();
    projectId = p.data!.id;
    const saved = await a.client.rpc("save_research_questions", {
      p_project: projectId,
      p_questions: ["Where do people stop?", "What makes it feel hard?", "What would help?"],
      p_origin: "human",
    });
    expect(saved.error).toBeNull();
  });

  it("members read their project's questions; another workspace and signed-out visitors don't", async () => {
    expect(
      (await a.client.from("research_questions").select("text").eq("project_id", projectId)).data,
    ).toHaveLength(3);
    expect(
      (await b.client.from("research_questions").select("text").eq("project_id", projectId)).data ??
        [],
    ).toHaveLength(0);
    expect((await anonClient().from("research_questions").select("text")).data ?? []).toHaveLength(
      0,
    );
  });

  it("another workspace can't add, change, delete or replace them", async () => {
    const ins = await b.client.from("research_questions").insert({
      workspace_id: a.workspaceId,
      project_id: projectId,
      text: "Sneaky question?",
    });
    expect(ins.error).not.toBeNull();
    await b.client
      .from("research_questions")
      .update({ text: "Changed?" })
      .eq("project_id", projectId);
    await b.client.from("research_questions").delete().eq("project_id", projectId);
    const rpc = await b.client.rpc("save_research_questions", {
      p_project: projectId,
      p_questions: ["One?", "Two?", "Three?"],
      p_origin: "human",
    });
    expect(rpc.error?.code).toBe("42501");
    const rows =
      await db`select text from public.research_questions where project_id = ${projectId}::uuid order by position`;
    expect(rows.map((r) => r.text)).toEqual([
      "Where do people stop?",
      "What makes it feel hard?",
      "What would help?",
    ]);
  });

  it("each member changes only their own review setting", async () => {
    expect(
      (await a.client.from("members").update({ review_questions: false }).eq("id", a.id)).error,
    ).toBeNull();
    await b.client.from("members").update({ review_questions: false }).eq("id", a.id);
    const [me] = await db`select review_questions from public.members where id = ${a.id}::uuid`;
    expect(me!.review_questions).toBe(false);
    await a.client.from("members").update({ review_questions: true }).eq("id", a.id);
    await b.client.from("members").update({ review_questions: false }).eq("id", a.id);
    const [again] = await db`select review_questions from public.members where id = ${a.id}::uuid`;
    expect(again!.review_questions).toBe(true);
  });
});
