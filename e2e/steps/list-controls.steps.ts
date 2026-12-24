// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { DESKTOP_VIEWPORT, PHONE_VIEWPORT } from "../support/event-links-ui.js";
import { test } from "../support/fixtures.js";
import { itemRowOf } from "../support/list-pages/item-row-of.js";
import { openListDetail } from "../support/list-pages/open-list-detail.js";
import { openShareDialogFor } from "../support/list-share/open-share-dialog-for.js";
import { shareDialogOf } from "../support/list-share/share-dialog-of.js";
import { openNewListDialog } from "../support/list-ui/open-new-list-dialog.js";
import { shareListForViewing } from "../support/share-list-for-viewing.js";

const { Given, When, Then } = createBdd(test);

When("Anna opens the new list dialog on a desktop screen", async ({ page }) => {
  await openNewListDialog(page, "/lists/all", DESKTOP_VIEWPORT);
});

When("Anna opens the new list dialog on a phone", async ({ page }) => {
  await openNewListDialog(page, "/lists", PHONE_VIEWPORT);
});

Given("Anna has opened the new list dialog", async ({ page }) => {
  await openNewListDialog(page, "/lists/all", DESKTOP_VIEWPORT);
});

Then("the new list dialog asks for a name, a type and a place", async ({ page }) => {
  await expect(page.getByTestId("new-list-name")).toBeVisible();
  await expect(page.getByTestId("segmented-option-general")).toBeVisible();
  await expect(page.getByTestId("segmented-option-shopping")).toBeVisible();
  await expect(page.getByTestId("new-list-where")).toBeVisible();
});

When("Anna submits the new list dialog without a name", async ({ page }) => {
  await page.getByTestId("new-list-submit").click();
});

Then("Anna is asked to enter a name for the list", async ({ page }) => {
  await expect(page.getByTestId("new-list-dialog").getByRole("alert")).toBeVisible();
});

When(
  /^Anna types the name "([^"]*)" and cancels the new list dialog$/,
  async ({ page }, title: string) => {
    await page.getByTestId("new-list-name").fill(title);
    await page.getByTestId("new-list-cancel").click();
    await expect(page.getByTestId("new-list-dialog")).toHaveCount(0);
  },
);

When(
  /^Anna chooses to move the list "([^"]*)" to the trash$/,
  async ({ page, world }, title: string) => {
    await openListDetail(page, world, title);
    await page.getByTestId("list-actions").click();
    await page.getByTestId("list-action-trash").click();
  },
);

Then("Anna is asked to confirm moving the list to the trash", async ({ page }) => {
  await expect(page.getByTestId("delete-list-dialog")).toBeVisible();
  await expect(page.getByTestId("delete-list-confirm")).toBeVisible();
});

When(
  /^Anna opens the list actions of "([^"]*)" on a phone$/,
  async ({ page, world }, title: string) => {
    await openListDetail(page, world, title, PHONE_VIEWPORT);
    await page.getByTestId("list-actions").click();
  },
);

Then("the list actions offer to move the list to the trash", async ({ page }) => {
  await expect(
    page.getByTestId("list-actions-sheet").getByTestId("list-action-trash"),
  ).toBeVisible();
});

Given(/^Ben has shared the list "([^"]*)" with Anna as view$/, async ({ world }, title: string) => {
  await shareListForViewing(world, "Ben", title, "Anna");
});

Then("Anna sees that the list is view only", async ({ page }) => {
  await expect(page.getByTestId("list-detail-header")).toContainText("View only");
});

Then("Anna has no actions to share or delete the list", async ({ page }) => {
  await expect(page.getByTestId("list-share-button")).toHaveCount(0);
  await expect(page.getByTestId("list-actions")).toHaveCount(0);
});

When(
  /^Anna opens the share dialog for the list "([^"]*)" on a desktop screen$/,
  async ({ page, world }, title: string) => {
    await openShareDialogFor(page, world, title, DESKTOP_VIEWPORT);
  },
);

When(
  /^Anna opens the share dialog for the list "([^"]*)" on a phone$/,
  async ({ page, world }, title: string) => {
    await openShareDialogFor(page, world, title, PHONE_VIEWPORT);
  },
);

Then("the list share dialog says that the list is not shared yet", async ({ page }) => {
  await expect(shareDialogOf(page)).toContainText("Not shared with anyone yet.");
});

Then(/^Anna has no way to assign the item "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(itemRowOf(page, text)).toBeVisible();
  await expect(itemRowOf(page, text).getByTestId("list-item-assignee")).toHaveCount(0);
});

When("Anna chooses to move the list to the trash from the list actions", async ({ page }) => {
  await page.getByTestId("list-action-trash").click();
  await expect(page.getByTestId("delete-list-dialog")).toBeVisible();
});
