import { expect, test } from "@playwright/test";
import { addPastedEmail } from "./helpers/brief";
import { openFold } from "./helpers/panel";
import { ready } from "./helpers/ready";
import { shoot } from "./helpers/shoot";
import { freshWorkspaceAdmin } from "./helpers/workspace";

test("Quick audit: run it on an email; every item is tagged toolkit, technical or outside", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const who = await freshWorkspaceAdmin();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // The audit needs the toolkit.
  await page.goto("/toolkit");
  await ready(page);
  await page.getByLabel("Upload toolkit").setInputFiles("fixtures/toolkit/sample-toolkit.csv");
  await page.getByRole("button", { name: /^Save as version \d+$/ }).click();
  await expect(page.getByText(/Toolkit version \d+ saved/)).toBeVisible();

  // A project with one email, approved, and on its canvas.
  await page.goto("/home");
  await page.getByRole("button", { name: "New project" }).click();
  await page.getByLabel("Project name").fill("Audit e2e");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page).toHaveURL(/\/projects\/[0-9a-f-]{36}\/brief$/);
  await page.getByLabel("Business objective").fill("Raise ID checks by 15% in 3 months");
  await page.getByLabel("Behavioural objective").fill("New customers upload their ID on day one");
  await page.getByLabel("Sector").selectOption("Banking");
  await addPastedEmail(page);
  await expect(page.getByRole("button", { name: "Approve objectives" })).not.toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await page.getByRole("button", { name: "Approve objectives" }).click();
  await page.getByRole("link", { name: "Go to canvas" }).click();

  await page
    .locator(".react-flow__node")
    .filter({ hasText: "Welcome to Examplebank" })
    .getByTestId("attachment-strip")
    .click();
  const side = page.getByRole("complementary", { name: "Email" });
  const audit = side.getByRole("region", { name: "Quick audit" });
  await expect(audit.getByText("Not audited yet.")).toBeVisible();
  // The phone view is prepared without asking, so the audit can use its picture.
  await expect(side.getByText("Preparing the phone view…")).toHaveCount(0, { timeout: 60_000 });

  // Run it: friction and failing checks under Needs attention, each with a tag and its proof.
  await audit.getByRole("button", { name: "Run quick audit" }).click();
  await expect(audit.getByText(/\d+ friction points?, \d+ working well/)).toBeVisible({
    timeout: 60_000,
  });
  await openFold(side, "Working well");
  const tags = side.getByTestId("finding-kind");
  await expect(tags.filter({ hasText: /^Toolkit · / }).first()).toBeVisible();
  await expect(side.getByText("“Welcome to Examplebank”").first()).toBeVisible();
  await expect(side.getByText("Audited against 20 toolkit principles")).toBeVisible();
  await expect(side.getByText(/No phone picture was used/)).toHaveCount(0);
  await shoot(page, "SCR15-quick-audit");

  // P1.6b (AC33.7): the friction points are now cards under *Friction findings* in the Findings lane.
  await page.keyboard.press("Escape");
  await expect(page.locator('[role="separator"][aria-label^="Friction findings"]')).toBeAttached();
  const friction = page
    .locator(".react-flow__node")
    .filter({ has: page.getByTestId("card-ref").filter({ hasText: /X\d+/ }) });
  await expect(friction.first()).toBeAttached();
  // DS31: a closed friction card shows its number and title; opening it shows the email and part.
  await expect(friction.first()).not.toContainText("Welcome to Examplebank");
  await friction
    .first()
    .getByRole("button", { name: "Show the proof" })
    .evaluate((b: HTMLButtonElement) => b.click());
  await expect(friction.first()).toContainText("Welcome to Examplebank");
});
