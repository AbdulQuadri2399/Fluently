import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createIsolatedUser, sql } from "../helpers/supabase";

// replace_email (DS33, 04 D55): emails stay closed to direct edits; this owner-run function is the
// one way to swap one for a new version, and it checks membership itself. Another workspace gets
// "not found"; the owner's workspace gets the new version, its card retitled and the old phone
// renders cleared.
const db = sql();
afterAll(() => db.end());

const parts = (subject: string) => ({
  subject,
  preheader: "New preheader",
  hero: { headline: null, hasImage: false, imageAlt: null, text: "" },
  body: { text: "one two three", wordCount: 3 },
  ctas: [{ text: "Go", href: "https://example.test", primary: true }],
  links: [],
  footer: { text: "", hasUnsubscribe: false },
  images: [],
  text: "one two three",
  wordCount: 3,
});

describe("RLS replace_email", () => {
  let a: Awaited<ReturnType<typeof createIsolatedUser>>;
  let b: Awaited<ReturnType<typeof createIsolatedUser>>;
  let emailId: string;
  let nodeId: string;
  let otherUpload: string;

  beforeAll(async () => {
    a = await createIsolatedUser();
    b = await createIsolatedUser();
    const p = await a.client
      .from("projects")
      .insert({
        workspace_id: a.workspaceId,
        name: "Replace RLS",
        mode: "optimise",
        channel: "email",
        created_by: a.id,
        updated_by: a.id,
      })
      .select("id")
      .single();
    const projectId = p.data!.id;
    const added = await a.client.rpc("add_email", {
      p_project: projectId,
      p_source: "paste",
      p_subject: "Old subject",
      p_html: "<p>Old</p>",
      p_parts: parts("Old subject"),
      p_upload: null as never,
    });
    expect(added.error).toBeNull();
    emailId = added.data as string;
    const [e] = await db`select node_id from public.emails where id = ${emailId}::uuid`;
    nodeId = e!.node_id as string;
    await db`insert into public.email_renders (workspace_id, project_id, email_id, images, storage_path, width, height)
      values (${a.workspaceId}::uuid, ${projectId}::uuid, ${emailId}::uuid, false, 'x/y/renders/z.png', 375, 800)`;
    // An upload in b's workspace, to check a's email can't take a file from elsewhere.
    const q = await b.client
      .from("projects")
      .insert({
        workspace_id: b.workspaceId,
        name: "Other",
        mode: "optimise",
        channel: "email",
        created_by: b.id,
        updated_by: b.id,
      })
      .select("id")
      .single();
    const [u] =
      await db`insert into public.uploads (workspace_id, project_id, kind, storage_path, file_name, mime, size_bytes, uploaded_by)
      values (${b.workspaceId}::uuid, ${q.data!.id}::uuid, 'asset', 'b/x.html', 'x.html', 'text/html', 10, ${b.id}::uuid) returning id`;
    otherUpload = u!.id as string;
  });

  const args = (over: Record<string, unknown> = {}) => ({
    p_email: emailId,
    p_source: "paste",
    p_subject: "New subject",
    p_html: "<p>New</p>",
    p_parts: parts("New subject"),
    p_upload: null as never,
    ...over,
  });

  it("another workspace gets not found, and nothing changes", async () => {
    const res = await b.client.rpc("replace_email", args());
    expect(res.error?.code).toBe("P0002");
    const [e] = await db`select subject from public.emails where id = ${emailId}::uuid`;
    expect(e!.subject).toBe("Old subject");
  });

  it("refuses an empty subject, and a file from another project", async () => {
    expect((await a.client.rpc("replace_email", args({ p_subject: " " }))).error?.code).toBe(
      "22023",
    );
    expect(
      (await a.client.rpc("replace_email", args({ p_source: "html", p_upload: otherUpload }))).error
        ?.code,
    ).toBe("P0002");
  });

  it("the owner's workspace replaces it: same card, new title, renders cleared", async () => {
    const [before] = await db`select updated_at from public.emails where id = ${emailId}::uuid`;
    const res = await a.client.rpc("replace_email", args());
    expect(res.error).toBeNull();
    expect(res.data).toBe(emailId);
    const [e] =
      await db`select subject, preheader, html, node_id, updated_at from public.emails where id = ${emailId}::uuid`;
    expect(e).toMatchObject({
      subject: "New subject",
      preheader: "New preheader",
      html: "<p>New</p>",
    });
    expect(e!.node_id).toBe(nodeId);
    expect(new Date(e!.updated_at).getTime()).toBeGreaterThan(
      new Date(before!.updated_at).getTime(),
    );
    const [n] =
      await db`select title, data, updated_by from public.nodes where id = ${nodeId}::uuid`;
    expect(n!.title).toBe("New subject");
    expect(n!.data).toMatchObject({ buttons: 1, hasPreheader: true, words: 3 });
    expect(n!.updated_by).toBe(a.id);
    const renders = await db`select id from public.email_renders where email_id = ${emailId}::uuid`;
    expect(renders).toHaveLength(0);
  });
});
