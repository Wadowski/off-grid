// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import { getListAs, renameListAs } from "../support/factories/lists.js";
import { test } from "../support/fixtures.js";
import {
  listCardTitled,
  listTitleField,
  openDesktopPath,
  startNewList,
} from "../support/list-screens.js";
import { storedListNamed } from "../support/stored-list-named.js";

const { When, Then } = createBdd(test);

When(
  /^Anna opens the lists of the family "([^"]*)" on a desktop screen$/,
  async ({ page, world }, family: string) => {
    await openDesktopPath(page, `/lists/family-${familyIdNamed(world, family)}`);
    await expect(page.getByTestId("lists-list-pane")).toBeVisible();
  },
);

When(/^Anna creates the list "([^"]*)" from the lists page$/, async ({ page }, title: string) => {
  await startNewList(page);
  await page.getByTestId("new-list-title").fill(title);
  await page.getByTestId("new-list-submit").click();
});

When("Anna starts a new list", async ({ page }) => {
  await startNewList(page);
});

When(/^(?:Anna|Ben) enters the list title "([^"]*)"$/, async ({ page }, title: string) => {
  await listTitleField(page).fill(title);
});

When("Anna confirms the new list", async ({ page }) => {
  await page.getByTestId("new-list-submit").click();
  await expect(page.getByTestId("create-list-dialog")).toHaveCount(0);
});

When(/^(?:Anna|Ben) starts renaming the list$/, async ({ page }) => {
  await page.getByTestId("lists-rename-list").click();
  await expect(page.getByTestId("rename-list-dialog")).toBeVisible();
});

When(/^(?:Anna|Ben) confirms the new name$/, async ({ page }) => {
  await page.getByTestId("rename-list-submit").click();
  await expect(page.getByTestId("rename-list-dialog")).toHaveCount(0);
});

When("Anna renames the list to {string}", async ({ page }, title: string) => {
  await page.getByTestId("lists-rename-list").click();
  await page.getByTestId("rename-list-title").fill(title);
  await page.getByTestId("rename-list-submit").click();
  await expect(page.getByTestId("rename-list-dialog")).toHaveCount(0);
});

Then("the detail of the list {string} is open", async ({ page }, title: string) => {
  await expect(
    page.getByTestId("list-detail-header").getByRole("heading", { name: title, exact: true }),
  ).toBeVisible();
});

Then("the phone detail of the list {string} is open", async ({ page }, title: string) => {
  await expect(
    page.getByTestId("lists-mobile-detail").getByRole("heading", { name: title }),
  ).toBeVisible();
});

Then("the lists pane shows a card titled {string}", async ({ page }, title: string) => {
  await expect(listCardTitled(page, title)).toBeVisible();
});

Then("Ben is not offered to rename the list", async ({ page }) => {
  await expect(page.getByTestId("mobile-item-rows")).toBeVisible();
  await expect(page.getByTestId("lists-rename-list")).toHaveCount(0);
});

When(
  /^Anna renames the list "([^"]*)" to "([^"]*)" in another session$/,
  async ({ world }, title: string, next: string) => {
    const list = storedListNamed(world, title);
    const session = await sessionOf(world, "Anna");
    const current = await getListAs(world.api, session, list.id, list.familyId);
    expect(current.status, `Anna could not read the list ${title}`).toBe(200);
    const { version } = current.body as { version: number };
    const renamed = await renameListAs(
      world.api,
      session,
      list.id,
      { title: next, expectedVersion: version },
      list.familyId,
    );
    expect(renamed.status, `Anna could not rename the list ${title}`).toBe(200);
  },
);

When("Anna tries to save the new name", async ({ page }) => {
  await page.getByTestId("rename-list-submit").click();
});

When("Anna tries to create the list", async ({ page }) => {
  await page.getByTestId("new-list-submit").click();
});

When("Anna puts the new list in the space {string}", async ({ page }, space: string) => {
  await page.getByTestId("new-list-space").selectOption({ label: space });
});

When("Ben opens the lists Anna shared with him on a desktop screen", async ({ page, world }) => {
  const anna = await sessionOf(world, "Anna");
  await openDesktopPath(page, `/lists/shared-${anna.userId}`);
  await expect(page.getByTestId("lists-shared-pane")).toBeVisible();
});

Then("the new list dialog says {string}", async ({ page }, message: string) => {
  await expect(page.getByTestId("create-list-dialog").getByRole("alert")).toHaveText(message);
});

Then("the rename dialog says {string}", async ({ page }, message: string) => {
  await expect(page.getByTestId("rename-list-dialog").getByRole("alert")).toHaveText(message);
});

Then("the list behind the dialog has the title {string}", async ({ page }, title: string) => {
  await expect(page.getByTestId("list-detail-header")).toContainText(title);
});

Then("the rename dialog stays open", async ({ page }) => {
  await expect(page.getByTestId("rename-list-dialog")).toBeVisible();
});
