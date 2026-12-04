// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { When, Then } = createBdd(test);

const UPLOAD_TIMEOUT_MS = 15_000;
const MOTION_BASE_SECONDS = 0.2;
const MOTION_FAST_SECONDS = 0.15;
const NO_MOTION_SECONDS = 0.001;

const uploadPanelOf = (page: Page): Locator => page.getByTestId("upload-queue-panel");

const uploadBodyOf = (page: Page): Locator => page.getByTestId("upload-queue-panel-body");

const rowOf = (page: Page, name: string): Locator =>
  page.getByTestId("upload-queue-panel-row").filter({ hasText: name });

const progressOf = (page: Page, name: string): Locator =>
  rowOf(page, name).getByTestId("upload-queue-panel-progress");

const statusOf = (page: Page, name: string): Locator =>
  rowOf(page, name).locator(".og-upload-status");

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

const animationNameOf = (locator: Locator): Promise<string> =>
  locator.evaluate((element) => getComputedStyle(element).animationName);

When("Anna minimizes the upload sheet", async ({ page }) => {
  const toggle = page.getByTestId("upload-queue-panel-toggle");
  if ((await toggle.getAttribute("aria-expanded")) === "true") {
    await toggle.click();
  }
});

Then(/^the upload row of "([^"]*)" animates its entrance$/, async ({ page }, name: string) => {
  const row = rowOf(page, name);
  await expect(row).toBeVisible({ timeout: UPLOAD_TIMEOUT_MS });
  expect(await animationNameOf(row)).toContain("og-upload-row-in");
  expect(await longestAnimationSeconds(row)).toBeCloseTo(MOTION_BASE_SECONDS, 2);
});

Then(/^the upload row of "([^"]*)" does not animate$/, async ({ page }, name: string) => {
  const row = rowOf(page, name);
  expect(await longestAnimationSeconds(row)).toBeLessThan(NO_MOTION_SECONDS);
});

Then(
  /^the progress of "([^"]*)" is complete in the good colour$/,
  async ({ page }, name: string) => {
    const progress = progressOf(page, name);
    await expect(progress).toHaveAttribute("aria-valuenow", "100", { timeout: UPLOAD_TIMEOUT_MS });
    await expect(progress.locator(".og-progress-fill")).toHaveAttribute("data-tone", "good");
  },
);

Then(/^the progress of "([^"]*)" is empty$/, async ({ page }, name: string) => {
  await expect(progressOf(page, name)).toHaveAttribute("aria-valuenow", "0");
});

Then(/^the status of "([^"]*)" animates its appearance$/, async ({ page }, name: string) => {
  const status = statusOf(page, name);
  expect(await animationNameOf(status)).toContain("og-upload-status-in");
  expect(await longestAnimationSeconds(status)).toBeCloseTo(MOTION_FAST_SECONDS, 2);
});

Then("the upload queue body animates its closing", async ({ page }) => {
  const body = uploadBodyOf(page);
  expect(await longestTransitionSeconds(body)).toBeCloseTo(MOTION_BASE_SECONDS, 2);
  await expect(body).toHaveAttribute("data-state", "collapsed");
});

Then("the upload queue body is hidden from assistive technology", async ({ page }) => {
  await expect(uploadBodyOf(page)).toBeHidden({ timeout: UPLOAD_TIMEOUT_MS });
});

Then("the upload queue body is visible", async ({ page }) => {
  await expect(uploadBodyOf(page)).toBeVisible({ timeout: UPLOAD_TIMEOUT_MS });
});

Then("the floating upload panel animates its closing", async ({ page }) => {
  const panel = uploadPanelOf(page);
  expect(await longestTransitionSeconds(panel)).toBeCloseTo(MOTION_BASE_SECONDS, 2);
});
