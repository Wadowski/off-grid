// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { rowNamed } from "../support/files-table.js";

const { When, Then } = createBdd(test);

const KEYBOARD_TAB_LIMIT = 60;
const TOAST_TIMEOUT_MS = 10_000;
const HOVER_HOLD_MS = 9_000;
const NO_MOTION_SECONDS = 0.001;

const toastOf = (page: Page): Locator => page.getByTestId("toast");
const toastWithText = (page: Page, text: string): Locator =>
  toastOf(page).filter({ hasText: text });
const statusRegionOf = (page: Page): Locator =>
  page.getByTestId("toast-region").getByRole("status");
const alertRegionOf = (page: Page): Locator => page.getByTestId("toast-region").getByRole("alert");

const longestTransitionSeconds = (locator: Locator): Promise<number> =>
  locator.evaluate((element) =>
    Math.max(
      ...getComputedStyle(element)
        .transitionDuration.split(",")
        .map((value) => parseFloat(value)),
    ),
  );

const longestAnimationSeconds = (locator: Locator): Promise<number> =>
  locator.evaluate((element) =>
    Math.max(
      ...getComputedStyle(element)
        .animationDuration.split(",")
        .map((value) => parseFloat(value)),
    ),
  );

const actionsTriggerOf = (page: Page, name: string): Locator =>
  rowNamed(page, name).getByTestId("file-actions-trigger");

const isInsideToast = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.activeElement?.closest('[data-testid="toast"]') !== null);

const moveToTrash = async (page: Page, name: string): Promise<void> => {
  await actionsTriggerOf(page, name).click();
  await page.getByRole("menu").getByTestId("file-action-delete").click();
  await page.getByTestId("delete-entry-confirm").click();
};

When(
  /^Anna moves the file "([^"]*)" to the trash from the files page$/,
  async ({ page }, name: string) => {
    await moveToTrash(page, name);
  },
);

When("Anna chooses Undo in the notification", async ({ page }) => {
  await toastWithText(page, "was moved to the trash.").getByTestId("toast-action").click();
});

When("Anna does not interact with the notification", async ({ page }) => {
  await expect(toastOf(page)).toBeVisible();
});

When("Anna points at the notification until its normal time has passed", async ({ page }) => {
  await toastOf(page).hover();
  await page.waitForTimeout(HOVER_HOLD_MS);
});

When("Anna moves the pointer away from the notification", async ({ page }) => {
  await page.mouse.move(0, 0);
});

When("Anna chooses the close control of the notification", async ({ page }) => {
  await toastOf(page).getByTestId("toast-dismiss").click();
});

When("Anna moves focus into the notification with the keyboard", async ({ page }) => {
  for (let press = 0; press < KEYBOARD_TAB_LIMIT; press++) {
    if (await isInsideToast(page)) {
      return;
    }
    await page.keyboard.press("Tab");
  }
  throw new Error("The keyboard could not reach the notification.");
});

Then(
  /^Anna sees a notification that "([^"]*)" was moved to the trash with an Undo action$/,
  async ({ page }, name: string) => {
    await expect(toastOf(page)).toContainText(`"${name}" was moved to the trash.`);
    await expect(toastOf(page).getByTestId("toast-action")).toContainText("Undo");
  },
);

Then(/^Anna sees a notification that "([^"]*)" was restored$/, async ({ page }, name: string) => {
  await expect(toastWithText(page, `"${name}" was restored.`)).toBeVisible();
});

Then(/^Anna sees a notification that "([^"]*)" was uploaded$/, async ({ page }, name: string) => {
  await expect(toastOf(page)).toContainText(`"${name}" was uploaded.`);
});

Then(
  /^Anna sees an error notification that "([^"]*)" could not be uploaded with the reason "([^"]*)"$/,
  async ({ page }, name: string, reason: string) => {
    await expect(alertRegionOf(page)).toContainText(`"${name}" could not be uploaded.`);
    await expect(alertRegionOf(page)).toContainText(reason);
  },
);

Then("the notification is gone", async ({ page }) => {
  await expect(toastOf(page)).toHaveCount(0, { timeout: TOAST_TIMEOUT_MS });
});

Then(/^Anna sees (\d+) notifications$/, async ({ page }, count: string) => {
  await expect(toastOf(page)).toHaveCount(Number(count));
});

Then(
  /^the notification that "([^"]*)" was moved to the trash is gone$/,
  async ({ page }, name: string) => {
    await expect(
      toastOf(page).filter({ hasText: `"${name}" was moved to the trash.` }),
    ).toHaveCount(0, { timeout: TOAST_TIMEOUT_MS });
  },
);

Then("the notification is still on screen", async ({ page }) => {
  await expect(toastOf(page)).toBeVisible();
});

Then("the main content of the page has focus", async ({ page }) => {
  await expect(page.locator("main")).toBeFocused();
});

Then("the notification is announced in a polite status region", async ({ page }) => {
  await expect(statusRegionOf(page)).toHaveAttribute("aria-live", "polite");
  await expect(statusRegionOf(page)).toContainText("was uploaded.");
});

Then("the error notification is announced in an alert region", async ({ page }) => {
  await expect(alertRegionOf(page)).toContainText("could not be uploaded.");
});

Then(/^the file "([^"]*)" is listed in the folder again$/, async ({ page }, name: string) => {
  await expect(rowNamed(page, name)).toBeVisible();
});

Then("the notification does not animate", async ({ page }) => {
  const seconds = await longestTransitionSeconds(toastOf(page));
  expect(seconds).toBeLessThan(NO_MOTION_SECONDS);
  expect(await longestAnimationSeconds(toastOf(page))).toBeLessThan(NO_MOTION_SECONDS);
});
