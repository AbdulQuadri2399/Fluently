import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { ready } from "./helpers/ready";
import { openReadyForResearch, startResearch } from "./helpers/research";
import { serviceClient } from "./helpers/workspace";
import { shoot } from "./helpers/shoot";

/** Adds a pasted email from the canvas Objectives lane (the brief is approved by now). */
async function addEmailOnCanvas(page: Page, subject: string) {
  await page.goto(`${new URL(page.url()).pathname.replace(/\/(report|brief)$/, "")}`);
  await ready(page);
  await page.getByRole("button", { name: "Add a card to Objectives" }).click();
  const dialog = page.getByRole("dialog", { name: "Add an email" });
  await dialog.getByLabel("Subject line").fill(subject);
  await dialog
    .getByLabel("Email HTML")
    .fill(
      '<h1>Welcome</h1><p>Thanks for joining.</p><table><tr><td bgcolor="#1a5fb4" style="background-color:#1a5fb4;padding:12px"><a href="https://example.org/verify">Verify my identity</a></td></tr></table>',
    );
  await dialog.getByRole("button", { name: "Add email" }).click();
  await expect(page.getByText("Email added.")).toBeVisible();
}

// P1.9 (AC34.2 to AC34.5): research, then the Audit report: every email judged against both
// objectives, every issue with the toolkit lens and the research lens, grouped under themes.
test("Audit report: build it after research, read both lenses by theme, download, see it go out of date", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const projectId = await openReadyForResearch(page);
  // Phase 1 audits emails: make the seeded project an email optimisation.
  await serviceClient()
    .from("projects")
    .update({ channel: "email", mode: "optimise" })
    .eq("id", projectId);
  await page.getByRole("link", { name: "Audit" }).click();
  await expect(page.getByText("The Audit report appears once research finishes.")).toBeVisible();

  await page.goto(`/projects/${projectId}`);
  await ready(page);
  await startResearch(page);
  // Phase 1 stops at the reports and themes: no choosing opportunities (AC33.4).
  await expect(page.getByText("Research is done. Next, build the Audit report.")).toBeVisible({
    timeout: 60_000,
  });
  await expect(page.getByTestId("lane-soon")).toHaveCount(4);
  await expect(page.getByRole("button", { name: "Add a card to Opportunities" })).toHaveCount(0);

  // No emails yet: the Audit tab asks for one.
  await page
    .getByRole("region", { name: "Decision panel" })
    .getByRole("link", { name: "Open the Audit report" })
    .click();
  await ready(page);
  await expect(page.getByText("Add at least one email to audit.")).toBeVisible();

  await addEmailOnCanvas(page, "Welcome to Examplebank");

  await page.goto(`/projects/${projectId}/report`);
  await ready(page);
  await expect(page.getByRole("heading", { name: "Audit report", level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Build the Audit report" }).click();
  await expect(page.getByRole("heading", { name: "Issues by theme", level: 2 })).toBeVisible({
    timeout: 60_000,
  });
  const issues = page.getByTestId("audit-issue");
  await expect(issues.first()).toBeVisible();
  const lensed = page.locator('[data-testid="audit-issue"]:has([data-testid="lens-toolkit"])');
  const n = await lensed.count();
  expect(n).toBeGreaterThan(0);
  await expect(page.locator('[data-testid="lens-research"]')).toHaveCount(n);
  await expect(page.getByText(/Research (agrees|disagrees)/).first()).toBeVisible();
  await expect(page.getByText("Neurons analysis, coming soon")).toBeVisible();
  await shoot(page, "SCR9-audit-report");

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  await page.getByRole("menuitem", { name: "Markdown (.md)" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^audit-report-.+\.md$/);
  const md = readFileSync((await file.path())!, "utf8");
  expect(md).toContain("## Issues by theme");
  expect(md).toMatch(/^- Research: /m);

  // The canvas card shows the report's size.
  await page.goto(`/projects/${projectId}`);
  await ready(page);
  await expect(page.getByTestId("report-card").filter({ hasText: "Audit report" })).toContainText(
    /1 email · \d+ issues · \d+ themes?/,
  );

  // A second email makes the report out of date; building again brings it back.
  await addEmailOnCanvas(page, "Your ID check is waiting");
  // AC31.9: the late email marks the themes out of date; phase 1 redraws them from the findings
  // without searching again (P1.10).
  await page.reload();
  await ready(page);
  await page.getByRole("button", { name: /Update out-of-date cards/ }).click();
  const redraw = page.getByRole("dialog", { name: "Redraw themes" });
  await expect(redraw).toContainText("It doesn't search again.");
  await redraw.getByRole("button", { name: "Redraw themes" }).click();
  await expect(page.getByText("Themes redrawn.")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: /Update out-of-date cards/ })).toHaveCount(0);
  await page.goto(`/projects/${projectId}/report`);
  await ready(page);
  await expect(page.getByText(/has changed since this report was built/)).toBeVisible();
  await page.getByRole("button", { name: "Build it again" }).click();
  await expect(page.getByText(/has changed since this report was built/)).toBeHidden({
    timeout: 60_000,
  });
  await expect(page.getByText(/2 emails · \d+ issues/)).toBeVisible();

  // The citation check stays reachable.
  await page.goto(`/projects/${projectId}/report?view=citations`);
  await expect(page.getByRole("heading", { name: "Citation check" })).toBeVisible();
  expect(await page.getByRole("row").count()).toBeGreaterThan(3);
});
