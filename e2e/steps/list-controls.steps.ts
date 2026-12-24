// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { shareListAs } from "../support/factories/lists.js";
import { DESKTOP_VIEWPORT, PHONE_VIEWPORT } from "../support/event-links-ui.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { openListDetail } from "../support/list-pages.js";
import { openShareDialog, shareDialogOf } from "../support/list-share-ui.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";
import { storedListNamed } from "../support/stored-list-named.js";

const { Given, When, Then } = createBdd(test);

const openNewListDialog = async (
  page: Page,
  path: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${path}`);
  await page.getByTestId("lists-new-list").click();
  await expect(page.getByTestId("new-list-dialog")).toBeVisible();
};

const openShareDialogOfList = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await openListDetail(page, world, title, viewport);
  await openShareDialog(page);
};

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
    await page.getByRole("button", { name: "Discard" }).click();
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
  const owner = await sessionOf(world, "Ben");
  const recipient =
    world.ownAccount === undefined ? await sessionOf(world, "Anna") : await ownSessionOf(world);
  const listId = storedListNamed(world, title).id;
  await expect
    .poll(
      async () =>
        (
          await shareListAs(world.api, owner, listId, {
            sharedWithUserId: recipient.userId,
            accessType: "view",
          })
        ).status,
      { message: `Ben could not share ${title} with Anna`, timeout: 20_000 },
    )
    .toBe(201);
});

Then("Anna sees that the list is view only", async ({ page }) => {
  await expect(page.getByTestId("list-detail-header")).toContainText("View only");
});

Then("Anna has no actions to share or delete the list", async ({ page }) => {
  await expect(page.getByTestId("list-share-button")).toHaveCount(0);
  await expect(page.getByTestId("list-actions")).toHaveCount(0);
});

When(
  /^Anna opens the share dialog of the list "([^"]*)" on a desktop screen$/,
  async ({ page, world }, title: string) => {
    await openShareDialogOfList(page, world, title, DESKTOP_VIEWPORT);
  },
);

When(
  /^Anna opens the share dialog of the list "([^"]*)" on a phone$/,
  async ({ page, world }, title: string) => {
    await openShareDialogOfList(page, world, title, PHONE_VIEWPORT);
  },
);

Then("the list share dialog says that the list is not shared yet", async ({ page }) => {
  await expect(shareDialogOf(page)).toContainText("Not shared with anyone yet.");
});
