import { cardMenu, openTab, openFold } from "./helpers/panel";
import { expect, test } from "@playwright/test";
import { ready } from "./helpers/ready";
import { freshWorkspaceUser, seedApprovedProject, serviceClient } from "./helpers/workspace";

async function openSeeded(page: import("@playwright/test").Page) {
  const who = await freshWorkspaceUser();
  const projectId = await seedApprovedProject(who.email);
  const db = serviceClient();
  const { data: p } = await db.from("projects").select("workspace_id").eq("id", projectId).single();
  const { data: objs } = await db
    .from("nodes")
    .select("id")
    .eq("project_id", projectId)
    .eq("type", "objective");
  const groups = [
    { key: "papers", title: "Academic papers", count: 12, status: "done" },
    { key: "web", title: "Web and market", count: 8, status: "done" },
  ];
  const { data: src } = await db
    .from("nodes")
    .insert({
      workspace_id: p!.workspace_id,
      project_id: projectId,
      type: "source",
      stage: "research",
      title: "Research sources",
      data: { groups },
      provenance: "ai",
      sort_order: 0,
    })
    .select("id")
    .single();
  // A finding under the sources card, to see it make room (DS31).
  await db.from("nodes").insert({
    workspace_id: p!.workspace_id,
    project_id: projectId,
    type: "finding",
    stage: "research",
    title: "People finish faster when they can see the end",
    data: { sources: [] },
    provenance: "ai",
    sort_order: 1,
  });
  await db.from("edges").insert(
    objs!.map((o) => ({
      workspace_id: p!.workspace_id,
      project_id: projectId,
      from_id: o.id,
      to_id: src!.id,
    })),
  );
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto(`/projects/${projectId}`);
  await ready(page);
  return { projectId, sourceId: src!.id as string };
}

test.describe("Cards: expand, edit (AC22.9, AC24.1, MI13, MI6)", () => {
  test("a card expands in place, and cards below make room", async ({ page }) => {
    await openSeeded(page);
    const card = page.locator(".react-flow__node").filter({ hasText: "Research sources" });
    await expect(card.getByText("Academic papers")).toHaveCount(0);
    const below = page
      .locator(".react-flow__node")
      .filter({ hasText: "People finish faster when they can see the end" });
    const before = (await below.boundingBox())!.y;
    // DS31: the opener is a footer line saying what is hidden.
    await card.getByRole("button", { name: "Show the sources" }).click();
    await expect(card.getByText("Academic papers")).toBeVisible();
    await expect(card.getByText("12")).toBeVisible();
    await expect.poll(async () => (await below.boundingBox())!.y).toBeGreaterThan(before);

    // Cards with nothing hidden have no opener: a passed ethics check, an objective.
    const ethics = page.locator(".react-flow__node").filter({ hasText: "Ethics check" });
    await expect(ethics.getByRole("button", { name: /^Show / })).toHaveCount(0);
    await expect(
      page
        .locator(".react-flow__node")
        .filter({ hasText: "Raise ID checks by 15%" })
        .getByRole("button", { name: /^Show / }),
    ).toHaveCount(0);

    await card.getByRole("button", { name: "Hide details" }).click();
    await expect(card.getByText("Academic papers")).toHaveCount(0);

    // The lane header opens every card in the lane at once.
    await page.getByRole("button", { name: "Expand all Findings" }).click();
    await expect(card.getByText("Academic papers")).toBeVisible();
    await page.getByRole("button", { name: "Collapse all Findings" }).click();
    await expect(card.getByText("Academic papers")).toHaveCount(0);
  });

  test("edit a card after a run: saved, marked edited by a person, history updated", async ({
    page,
  }) => {
    await openSeeded(page);
    await page.getByText("Research sources").click();
    const panel = page.getByRole("complementary", { name: "Source" });
    await cardMenu(page, panel, "Edit");
    await panel.getByLabel("Title").fill("Sources, checked by Ada");
    await panel.getByLabel("Notes").fill("Two duplicate papers removed.");
    await panel.getByRole("button", { name: "Save" }).click();
    await expect(
      page.locator(".react-flow__node").filter({ hasText: "Sources, checked by Ada" }),
    ).toBeVisible();
    await expect(panel.getByText("Two duplicate papers removed.")).toBeVisible();
    await openTab(panel, "About");
    await expect(panel.getByText("AI, edited by a person")).toBeVisible();
    await openFold(panel, "History");
    await expect(panel.getByText(/^Edited · /)).toBeVisible();

    // Objectives point to the brief instead.
    await page.locator(".react-flow__node").filter({ hasText: "Raise ID checks by 15%" }).click();
    await openTab(page.getByRole("complementary", { name: "Objective" }), "Overview");
    await expect(page.getByText("Objectives are edited in the brief.")).toBeVisible();
  });
});
