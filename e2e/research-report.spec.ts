import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { ready } from "./helpers/ready";
import { openReadyForResearch, startResearch } from "./helpers/research";
import { shoot } from "./helpers/shoot";

// P1.7 Research report (AC34.1, AC34.4).
test("research → Research report card on the canvas → Research tab, by question → download", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const projectId = await openReadyForResearch(page);
  await startResearch(page);
  await expect(
    page.getByText("Research is done. Choose which opportunities to take forward."),
  ).toBeVisible({ timeout: 90_000 });
  await page.goto(`/projects/${projectId}`);
  await ready(page);

  // AC34.4: a Research report card at the end of the research findings.
  const card = page.getByTestId("report-card").filter({ hasText: "Research report" });
  await expect(card).toBeAttached();
  await expect(page.locator('[role="separator"][aria-label^="Research report"]')).toBeAttached();
  await card.getByRole("link", { name: "Open the Research report" }).click();
  await expect(page).toHaveURL(new RegExp(`/projects/${projectId}/research$`));
  await ready(page);

  // AC34.1: objectives, one section per research question with a status, themes, references.
  await expect(page.getByRole("heading", { name: "Research report", level: 1 })).toBeVisible();
  const nav = page.getByRole("link", { name: "Research", exact: true });
  await expect(nav).toHaveAttribute("aria-current", "page");
  const questions = page.getByTestId("research-question");
  expect(await questions.count()).toBeGreaterThanOrEqual(3);
  await expect(
    questions.first().getByText(/Answered|Partly answered|No evidence found/),
  ).toBeVisible();
  for (const h of [
    "Objectives",
    "Research questions",
    "Themes in the evidence",
    "Evidence gaps",
    "References",
  ])
    await expect(page.getByRole("heading", { name: h, level: 2 })).toBeVisible();
  await shoot(page, "SCR9-research-report");

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  await page.getByRole("menuitem", { name: "Markdown (.md)" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^research-report-.+\.md$/);
  const md = readFileSync((await file.path())!, "utf8");
  expect(md).toContain("## Research questions");

  // The other report is now the Audit tab.
  await page.getByRole("link", { name: "Audit", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/projects/${projectId}/report$`));
});
