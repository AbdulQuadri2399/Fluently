import { expect, test } from "@playwright/test";
import { latestLinkTo } from "./helpers/mail";
import { freshWorkspaceUser, serviceClient } from "./helpers/workspace";

// Password reset (AC1.5): the emailed link must work in any browser, and say so when it can't.
test.describe("Reset password", () => {
  test("a reset link works in a browser that never asked for it, and the new password signs in", async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    const who = await freshWorkspaceUser();
    const { data, error } = await serviceClient().auth.admin.generateLink({
      type: "recovery",
      email: who.email,
      options: { redirectTo: "http://localhost:3100/auth/confirm" },
    });
    if (error || !data) throw new Error(error?.message);

    // A different browser from any that asked for the link, with no cookies at all.
    const phone = await browser.newContext();
    const page = await phone.newPage();
    await page.goto(data.properties.action_link);
    await expect(page).toHaveURL(/\/reset\/update$/);
    await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
    await page.getByLabel("New password").fill("a-brand-new-password-1");
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page).toHaveURL(/\/home$/);
    await phone.close();

    // The new password works on a clean browser; the old one doesn't.
    const fresh = await browser.newContext();
    const signIn = await fresh.newPage();
    await signIn.goto("/sign-in");
    await signIn.getByLabel("Email").fill(who.email);
    await signIn.getByLabel("Password").fill(who.password);
    await signIn.getByRole("button", { name: "Sign in" }).click();
    await expect(
      signIn.getByText("That email and password don't match. Check them and try again."),
    ).toBeVisible();
    await signIn.getByLabel("Password").fill("a-brand-new-password-1");
    await signIn.getByRole("button", { name: "Sign in" }).click();
    await expect(signIn).toHaveURL(/\/home$/);
    await fresh.close();
  });

  test("an expired reset link says so and offers a new one, instead of dropping you on sign-in", async ({
    page,
  }) => {
    await page.goto(
      "/auth/confirm#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired",
    );
    await expect(page).toHaveURL(/\/auth\/expired\?type=recovery$/);
    await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "This link has expired. We can send you a new one." }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Send a new link" })).toBeVisible();
  });

  test("an address with nothing in it is treated as an expired sign-up link", async ({ page }) => {
    await page.goto("/auth/confirm");
    await expect(page).toHaveURL(/\/auth\/expired\?type=signup$/);
  });

  test("after asking for a link, the page says how long to wait and where to look", async ({
    page,
  }) => {
    await page.goto("/reset");
    await page.getByLabel("Email").fill("someone@example.org");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(
      page.getByText("If that email has a Fluently account, a reset link is on its way."),
    ).toBeVisible();
    await expect(
      page.getByText("It can take a few minutes. Check your spam folder if you can't see it."),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Send another link" })).toBeVisible();
  });

  test("ask for a link on the page, open the emailed link in another browser, choose a new password", async ({
    page,
    browser,
  }) => {
    test.setTimeout(90_000);
    const who = await freshWorkspaceUser();
    await page.goto("/reset");
    await page.getByLabel("Email").fill(who.email);
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText("It can take a few minutes.")).toBeVisible();
    const link = await latestLinkTo(who.email);

    const other = await browser.newContext();
    const p2 = await other.newPage();
    await p2.goto(link);
    await expect(p2).toHaveURL(/\/reset\/update$/);
    await p2.getByLabel("New password").fill("another-new-password-2");
    await p2.getByRole("button", { name: "Save new password" }).click();
    await expect(p2).toHaveURL(/\/home$/);
    await other.close();
  });
});
