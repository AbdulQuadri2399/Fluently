import { expect, test } from "@playwright/test";
import { ready } from "./helpers/ready";
import { openReadyForResearch } from "./helpers/research";
import { shoot } from "./helpers/shoot";

// P1.8 research questions (AC32.1 to AC32.4).
test("review the questions before research, then change them and the research goes out of date", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const projectId = await openReadyForResearch(page);

  // AC32.1 to AC32.3: Start research opens the questions, written from the objectives, with a cost.
  await page.getByRole("button", { name: "Start research" }).click();
  const dialog = page.getByRole("dialog", { name: "Research questions" });
  await expect(dialog.getByLabel("Question 1", { exact: true })).toHaveValue(/\S/, {
    timeout: 30_000,
  });
  await expect(
    dialog.getByText(/Research will cost about (£\d+\.\d\d|<£0\.01) in AI use\./),
  ).toBeVisible();
  await expect(
    dialog.getByRole("checkbox", { name: "Review questions before research runs" }),
  ).toBeChecked();
  // Add one of our own and move it to the top.
  await dialog.getByRole("button", { name: "Add a question" }).click();
  const count = await dialog.getByRole("listitem").count();
  await dialog
    .getByLabel(`Question ${count}`, { exact: true })
    .fill("Who do people ask for help with the photo step?");
  for (let i = count; i > 1; i--)
    await dialog.getByRole("button", { name: `Move question ${i} up` }).click();
  await expect(dialog.getByLabel("Question 1", { exact: true })).toHaveValue(
    "Who do people ask for help with the photo step?",
  );
  await shoot(page, "SCR13-questions");
  await dialog.getByRole("button", { name: "Start research" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(/Research is done/)).toBeVisible({ timeout: 90_000 });

  // The run used them: "See what it's doing" lists our question first.
  await page.getByRole("button", { name: "See what it's doing" }).click();
  const activity = page.getByRole("dialog", { name: "What Fluently is doing" });
  await expect(
    activity.getByRole("listitem").filter({ hasText: "Who do people ask for help" }).first(),
  ).toBeVisible();
  await page.keyboard.press("Escape");

  // AC32.4: on the Brief, changing the questions marks the research out of date.
  await page.goto(`/projects/${projectId}/brief`);
  await ready(page);
  const section = page.getByRole("region", { name: "Research questions" });
  await expect(section.getByText(/Changing the questions marks it out of date/)).toBeVisible();
  await expect(section.getByLabel("Question 1", { exact: true })).toHaveValue(
    "Who do people ask for help with the photo step?",
  );
  await section.getByRole("button", { name: /Remove question 2/ }).click();
  await section.getByRole("button", { name: "Save questions" }).click();
  await expect(section.getByText(/The research is now out of date/)).toBeVisible();
  await page.goto(`/projects/${projectId}`);
  await ready(page);
  await expect(page.getByText("Out of date").first()).toBeVisible();
});
