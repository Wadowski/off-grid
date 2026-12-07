// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { Given, Then } = createBdd(test);

const DIALOG_TIMEOUT_MS = 10_000;
const SLOW_TRANSITION_SECONDS = 0.3;
const NO_MOTION_SECONDS = 0.001;

const newFolderDialogOf = (page: Page): Locator => page.getByTestId("new-folder-dialog");

const newFolderButtonOf = (page: Page): Locator =>
  page.getByTestId("files-new-folder-button").or(page.getByTestId("files-top-bar-new-folder"));

const longestTransitionSeconds = (locator: Locator): Promise<number> =>
  locator.evaluate((element) =>
    Math.max(
      ...getComputedStyle(element)
        .transitionDuration.split(",")
        .map((value) => parseFloat(value)),
    ),
  );

Given("Anna has turned on reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

Then("the New folder dialog animates its opening", async ({ page }) => {
  const seconds = await longestTransitionSeconds(newFolderDialogOf(page));
  expect(seconds).toBeCloseTo(SLOW_TRANSITION_SECONDS, 2);
});

Then("the New folder dialog does not animate", async ({ page }) => {
  const seconds = await longestTransitionSeconds(newFolderDialogOf(page));
  expect(seconds).toBeLessThan(NO_MOTION_SECONDS);
});

Then("the focus is back on the New folder button", async ({ page }) => {
  await expect(newFolderButtonOf(page)).toBeFocused({ timeout: DIALOG_TIMEOUT_MS });
});
