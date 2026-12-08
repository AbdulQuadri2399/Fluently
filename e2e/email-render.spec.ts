import { expect, test } from "@playwright/test";
import { openNewBrief } from "./helpers/brief";
import { openFold, openTab } from "./helpers/panel";
import { shoot } from "./helpers/shoot";
import { freshWorkspaceUser } from "./helpers/workspace";

const HTML =
  '<div style="display:none;max-height:0;overflow:hidden;">Two quick steps left.</div>' +
  '<table width="600" style="width:600px"><tr><td><h1>Welcome to Examplebank</h1><p>Thanks for joining.</p></td></tr>' +
  '<tr><td bgcolor="#1a5fb4" style="background-color:#1a5fb4;padding:12px"><a href="https://example.org/verify" style="color:#ffffff">Verify my identity</a></td></tr></table>';

test("Phone view: prepared without asking, technical checks in plain words, replace the email", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openNewBrief(page, await freshWorkspaceUser(), "new", false);
  await page.getByLabel("Business objective").fill("Raise ID checks by 15% in 3 months");
  await page.getByLabel("Behavioural objective").fill("New customers upload their ID on day one");
  await page.getByLabel("Sector").selectOption("Banking");
  await page.getByRole("button", { name: "Add email" }).click();
  const add = page.getByRole("dialog", { name: "Add an email" });
  await add.getByLabel("Subject line").fill("Welcome to Examplebank");
  await add.getByLabel("Email HTML").fill(HTML);
  await add.getByRole("button", { name: "Add email" }).click();

  await expect(page.getByRole("button", { name: "Approve objectives" })).not.toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await page.getByRole("button", { name: "Approve objectives" }).click();
  await page.getByRole("link", { name: "Go to canvas" }).click();

  // The card says an email is attached and that its preview is in the side panel; clicking opens it.
  const card = page.locator(".react-flow__node").filter({ hasText: "Welcome to Examplebank" });
  const strip = card.getByTestId("attachment-strip");
  await expect(strip).toContainText("Email attached");
  await expect(strip).toContainText("Phone preview and details in the side panel");
  await shoot(page, "SCR5-email-attached");
  await strip.click();
  await expect(strip).toContainText("Showing in the side panel");
  const side = page.getByRole("complementary", { name: "Email" });
  const panel = side.getByRole("region", { name: "Phone view" });

  // One phone, showing the live email; the render behind it is prepared without a click.
  await expect(panel.getByTestId("phone-frame")).toBeVisible();
  await expect(page.getByTestId("phone-frame")).toHaveCount(1);
  const email = page.frameLocator("iframe[title^='Preview of']");
  await expect(email.getByText("Welcome to Examplebank")).toBeVisible();
  await expect(email.locator("[data-fold]")).toBeAttached();
  await expect(side.getByRole("button", { name: /render/i })).toHaveCount(0);

  // Overview: what was measured, as technical checks in plain words.
  const attention = side.getByRole("region", { name: "Needs attention" });
  await expect(attention.getByText(/Wider than a phone/)).toBeVisible({ timeout: 60_000 });
  await expect(attention.getByText("Technical check").first()).toBeVisible();
  await openFold(side, "Technical checks passed");
  await expect(side.getByText(/Has a preheader \(\d+ characters\)/)).toBeVisible();
  await shoot(page, "SCR5-phone-view");

  // Email tab: the parts once, buttons and links with their measurements in a fold.
  await openTab(side, "Email");
  await openFold(side, "Buttons and links");
  await expect(
    side.getByRole("region", { name: "Buttons and links" }).getByText("Verify my identity"),
  ).toBeVisible();
  await shoot(page, "SCR5-email-tab");

  // The other images setting is prepared too; the phone stays one.
  await panel.getByLabel(/Load this email's images/).check();
  await expect(page.getByTestId("phone-frame")).toHaveCount(1);
  await expect(panel.getByRole("alert")).toHaveCount(0);
  await panel.getByLabel(/Load this email's images/).uncheck();

  // Replace email: same card, new version, checked again.
  await side.getByRole("button", { name: "Replace email" }).click();
  const replace = page.getByRole("dialog", { name: "Replace this email" });
  await replace.getByLabel("Subject line").fill("Welcome back to Examplebank");
  await replace
    .getByLabel("Email HTML")
    .fill(
      '<h1>Welcome back</h1><p><a href="https://example.org/verify">Verify my identity</a></p>',
    );
  await replace.getByRole("button", { name: "Replace email" }).click();
  await expect(page.getByText("Email replaced.")).toBeVisible();
  await expect(
    page.locator(".react-flow__node").filter({ hasText: "Welcome back to Examplebank" }),
  ).toBeVisible();
  await expect(email.getByText("Welcome back", { exact: true })).toBeVisible();
  await openTab(side, "Overview");
  await expect(side.getByText(/Fits a phone screen without shrinking/)).toBeAttached({
    timeout: 60_000,
  });
});
