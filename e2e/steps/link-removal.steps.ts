// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  DESKTOP_VIEWPORT,
  LOAD_TIMEOUT_MS,
  linksOf,
  openEditForm,
  settleMotion,
} from "../support/event-links-ui.js";
import { openFileDetailsPage } from "../support/file-links-ui.js";
import { eventually } from "../support/eventually.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { listLinks } from "../support/link-scenario.js";
import { captureScreen, screenNameFor } from "../support/screenshots.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";

const { When, Then } = createBdd(test);

const FEATURE = "Links between files, folders and calendar events";

const confirmationOf = (page: Page): Locator => page.getByTestId("remove-link-dialog");

const rowTitled = (scope: Locator, title: string): Locator =>
  scope.getByTestId("entity-link-row").filter({ hasText: title });

const askToRemove = async (scope: Locator, page: Page, title: string): Promise<void> => {
  const row = rowTitled(scope, title);
  await row.getByTestId("entity-link-menu-trigger").click();
  await page.getByTestId("entity-link-remove-action").click();
  await expect(confirmationOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
};

const confirmRemoval = async (page: Page): Promise<void> => {
  await page.getByTestId("remove-link-confirm").click();
  await expect(confirmationOf(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
};

const fileLinksOf = (page: Page): Locator => page.getByTestId("file-links");

const openFileLinks = async (page: Page, world: ScenarioWorld, fileName: string) => {
  await openFileDetailsPage(page, world, fileName, DESKTOP_VIEWPORT);
};

const openEventLinks = async (page: Page, world: ScenarioWorld, eventTitle: string) => {
  await openEditForm(page, world, "Anna", eventTitle, DESKTOP_VIEWPORT);
};

const expectStillExists = async (world: ScenarioWorld, title: string): Promise<void> => {
  await eventually(
    async () => {
      const response = await listLinks(world, "Anna", title);
      expect(response.status(), `"${title}" can no longer be found`).toBe(200);
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
};

When(
  /^Anna removes the link between "([^"]*)" and "([^"]*)" from the Links tab of the file details$/,
  async ({ page, world }, fileName: string, otherEnd: string) => {
    await openFileLinks(page, world, fileName);
    await askToRemove(fileLinksOf(page), page, otherEnd);
    await confirmRemoval(page);
    await expect(page.getByTestId("file-links-empty")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  },
);

When(
  /^Anna removes the link between "([^"]*)" and "([^"]*)" from the edit form of the event$/,
  async ({ page, world }, eventTitle: string, otherEnd: string) => {
    await openEventLinks(page, world, eventTitle);
    await askToRemove(linksOf(page), page, otherEnd);
    await confirmRemoval(page);
    await expect(page.getByTestId("event-links-empty")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  },
);

When(
  /^Anna asks to remove the link between "([^"]*)" and "([^"]*)" from the Links tab of the file details$/,
  async ({ page, world }, fileName: string, otherEnd: string) => {
    await openFileLinks(page, world, fileName);
    await askToRemove(fileLinksOf(page), page, otherEnd);
  },
);

When(
  /^Anna asks to remove the link between "([^"]*)" and "([^"]*)" from the edit form of the event$/,
  async ({ page, world }, eventTitle: string, otherEnd: string) => {
    await openEventLinks(page, world, eventTitle);
    await askToRemove(linksOf(page), page, otherEnd);
  },
);

When("Anna cancels the removal of the link", async ({ page }) => {
  await page.getByTestId("remove-link-cancel").click();
  await expect(confirmationOf(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
});

Then(
  /^Anna is asked to confirm removing the link to "([^"]*)"$/,
  async ({ page, $tags }, otherEnd: string) => {
    await expect(confirmationOf(page)).toContainText(otherEnd);
    await expect(confirmationOf(page)).toContainText("The file and the event are not deleted.");
    await captureScreen(page, screenNameFor(page.url(), $tags), FEATURE, () => settleMotion(page));
  },
);

Then(/^Anna sees that the file "([^"]*)" still exists$/, async ({ world }, name: string) => {
  await expectStillExists(world, name);
});

Then(/^Anna sees that the event "([^"]*)" still exists$/, async ({ world }, title: string) => {
  await expectStillExists(world, title);
});
