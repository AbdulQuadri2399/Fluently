import { expect, test } from "@playwright/test";
import { SEEDED, signIn } from "./helpers/auth";
import { shoot } from "./helpers/shoot";

// Owner, 2026-12-06: dark by default, a remembered Appearance choice, and a sidebar that makes the
// current page obvious.
test("opens in dark; Light is remembered; the sidebar marks the current page", async ({ page }) => {
  await signIn(page, SEEDED.member);
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");

  await page.goto("/toolkit");
  const nav = page.getByRole("navigation", { name: "Main" });
  const current = nav.getByRole("link", { name: "Toolkit" });
  await expect(current).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Projects" })).not.toHaveAttribute(
    "aria-current",
    "page",
  );
  // Salient: a tinted background and a bar on the left edge.
  const bg = await current.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(bg).not.toBe("rgba(0, 0, 0, 0)");
  const bar = await current.evaluate((el) => getComputedStyle(el, "::before").width);
  expect(bar).toBe("3px");
  await shoot(page, "SCR3-sidebar-current", { widths: [1280] });

  await page.getByRole("button", { name: "Account" }).click();
  await expect(page.getByRole("menuitemradio", { name: "Dark" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await page.getByRole("menuitemradio", { name: "Light" }).click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
});
