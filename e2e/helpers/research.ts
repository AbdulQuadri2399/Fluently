import { expect, type Page } from "@playwright/test";
import { ready } from "./ready";
import { freshWorkspaceAdmin, seedApprovedProject, serviceClient } from "./workspace";

/** A fresh admin with the sample toolkit and a project ready for research, opened on its canvas. */
export async function openReadyForResearch(page: Page, brief?: string) {
  const who = await freshWorkspaceAdmin();
  const projectId = await seedApprovedProject(who.email);
  if (brief)
    await serviceClient()
      .from("intakes")
      .update({ audience_context: brief })
      .eq("project_id", projectId);
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/toolkit");
  await ready(page);
  await page.getByLabel("Upload toolkit").setInputFiles("fixtures/toolkit/sample-toolkit.csv");
  await page.getByRole("button", { name: /^Save as version \d+$/ }).click();
  await expect(page.getByText(/Toolkit version \d+ saved/)).toBeVisible();
  await page.goto(`/projects/${projectId}`);
  await ready(page);
  return projectId;
}

/**
 * Presses Start research. Members review the questions first by default (P1.8, AC32.2), so when the
 * questions dialog opens, wait for them and start from there.
 */
export async function startResearch(page: Page) {
  await page.getByRole("button", { name: "Start research" }).click();
  const dialog = page.getByRole("dialog", { name: "Research questions" });
  const opened = await dialog
    .waitFor({ state: "visible", timeout: 10_000 })
    .then(() => true)
    .catch(() => false);
  if (opened) {
    await expect(dialog.getByLabel("Question 1", { exact: true })).toHaveValue(/\S/, {
      timeout: 30_000,
    });
    await dialog.getByRole("button", { name: "Start research" }).click();
    await expect(dialog).toBeHidden({ timeout: 30_000 });
  }
}
