// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";

const { When, Then } = createBdd(test);

const PHONE_WIDTH = 375;
const PHONE_HEIGHT = 812;
const DIALOG_TIMEOUT_MS = 10_000;
const UPLOAD_TIMEOUT_MS = 30_000;
const DRIVE_URL_PATTERN = /\/files\/([0-9a-f-]{36})/;
const ENTRY_ROWS = '[data-testid="file-table-row"], [data-testid="file-row"]';

const entryRowNamed = (page: Page, name: string): Locator =>
  page.locator(ENTRY_ROWS).filter({ has: page.getByText(name, { exact: true }) });

const openActionsOf = async (page: Page, name: string): Promise<void> => {
  await entryRowNamed(page, name).getByTestId("file-actions-trigger").click();
};

const openEntry = async (page: Page, name: string): Promise<void> => {
  const row = entryRowNamed(page, name);
  const activator = row.getByTestId("file-table-activate");
  if ((await activator.count()) > 0) {
    await activator.click();
    return;
  }
  await row.click();
};

const expandDriveInMoveDialog = async (page: Page, driveName: string): Promise<void> => {
  const driveItem = page
    .getByTestId("move-dialog-tree")
    .locator('li[role="treeitem"]')
    .filter({ has: page.getByText(driveName, { exact: true }) })
    .first();
  if ((await driveItem.getAttribute("aria-expanded")) === "false") {
    await driveItem.locator(":scope > div > span").first().click();
  }
  await expect(driveItem).toHaveAttribute("aria-expanded", "true", { timeout: DIALOG_TIMEOUT_MS });
};

const moveTreeRowNamed = (page: Page, name: string): Locator =>
  page
    .getByTestId("move-dialog-tree")
    .locator('li[role="treeitem"] > div')
    .filter({ has: page.getByText(name, { exact: true }) });

const openFilesPageOnPhone = async (page: Page): Promise<void> => {
  await page.setViewportSize({ width: PHONE_WIDTH, height: PHONE_HEIGHT });
  await page.goto(`${webBaseUrl()}/files`);
  await expect(page.getByTestId("files-page")).toBeVisible({ timeout: DIALOG_TIMEOUT_MS });
};

const openFilesPageOnDesktop = async (page: Page): Promise<void> => {
  await page.goto(`${webBaseUrl()}/files`);
  await expect(page.getByTestId("files-page")).toBeVisible({ timeout: DIALOG_TIMEOUT_MS });
};

When("I open the Files page on a phone", async ({ page }) => {
  await openFilesPageOnPhone(page);
});

When(
  /^I open the Files page on the (desktop|phone) viewport$/,
  async ({ page }, viewport: string) => {
    if (viewport === "phone") {
      await openFilesPageOnPhone(page);
      return;
    }
    await openFilesPageOnDesktop(page);
  },
);

When(/^I upload the file "([^"]*)" with the Upload button$/, async ({ page }, name: string) => {
  await page.getByTestId("files-upload-input").setInputFiles({
    name,
    mimeType: "text/plain",
    buffer: Buffer.from(`Contents of ${name}`),
  });
  await expect(entryRowNamed(page, name)).toBeVisible({ timeout: UPLOAD_TIMEOUT_MS });
});

When(/^I create the folder "([^"]*)" from New folder$/, async ({ page }, name: string) => {
  await page
    .getByTestId("files-new-folder-button")
    .or(page.getByTestId("files-top-bar-new-folder"))
    .click();
  await page.getByTestId("new-folder-name").fill(name);
  await page.getByTestId("new-folder-submit").click();
});

When(
  /^I rename the entry "([^"]*)" to "([^"]*)"$/,
  async ({ page }, name: string, newName: string) => {
    await openActionsOf(page, name);
    await page.getByRole("menu").getByTestId("file-action-rename").click();
    await page.getByTestId("rename-entry-name").fill(newName);
    await page.getByTestId("rename-entry-submit").click();
  },
);

When(
  /^I move the entry "([^"]*)" to the folder "([^"]*)"$/,
  async ({ page }, name: string, folderName: string) => {
    await openActionsOf(page, name);
    await page.getByRole("menu").getByTestId("file-action-move").click();
    await expandDriveInMoveDialog(page, "Personal");
    await moveTreeRowNamed(page, folderName).click();
    await page.getByTestId("move-dialog-confirm").click();
  },
);

When(/^I open the folder "([^"]*)"$/, async ({ page }, name: string) => {
  await openEntry(page, name);
});

When(/^I move the entry "([^"]*)" to the trash$/, async ({ page }, name: string) => {
  await openActionsOf(page, name);
  await page.getByRole("menu").getByTestId("file-action-delete").click();
  await page.getByTestId("delete-entry-confirm").click();
});

When("I open the trash", async ({ page }) => {
  await expect(page).toHaveURL(DRIVE_URL_PATTERN, { timeout: DIALOG_TIMEOUT_MS });
  const driveId = DRIVE_URL_PATTERN.exec(page.url())?.[1];
  if (driveId === undefined) {
    throw new Error("The Files page does not show a drive.");
  }
  await page.goto(`${webBaseUrl()}/files/${driveId}/trash`);
  await expect(page.getByTestId("trash-page")).toBeVisible({ timeout: DIALOG_TIMEOUT_MS });
});

When(/^I restore the entry "([^"]*)" from the trash$/, async ({ page }, name: string) => {
  const restore = page.getByRole("button", { name: `Restore ${name}` });
  await restore.click();
  await expect(restore).toHaveCount(0, { timeout: DIALOG_TIMEOUT_MS });
});

When("I go back", async ({ page }) => {
  await page.goBack();
});

Then(/^the entry "([^"]*)" is listed in the trash$/, async ({ page }, name: string) => {
  await expect(page.getByRole("button", { name: `Restore ${name}` })).toBeVisible({
    timeout: DIALOG_TIMEOUT_MS,
  });
});
