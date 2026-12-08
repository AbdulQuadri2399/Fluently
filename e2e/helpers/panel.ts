import { expect, type Locator, type Page } from "@playwright/test";

// DS33: the side panel is a summary, then tabs, then folds; these open the right part of it.

/** Opens a tab in the side panel (Overview, Email, Sources, About). */
export async function openTab(panel: Locator, name: string) {
  await panel.getByRole("tab", { name, exact: true }).click();
}

/** Opens a fold in the side panel if it's closed (folds remember their state). */
export async function openFold(panel: Locator, name: string) {
  const button = panel
    .getByRole("region", { name, exact: true })
    .getByRole("button", { name: new RegExp(`^${name}`) });
  if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
}

/** Chooses an item from the card's "More actions" menu. */
export async function cardMenu(page: Page, panel: Locator, item: string) {
  // A click that lands while the menu is still opening can be dropped; retry until it closes.
  await expect(async () => {
    const menu = page.getByRole("menu");
    if (!(await menu.isVisible()))
      await panel.getByRole("button", { name: "More actions" }).click();
    await page.waitForTimeout(150);
    await menu.getByRole("menuitem", { name: item }).click({ timeout: 2000 });
    await expect(menu).toBeHidden({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });
}
