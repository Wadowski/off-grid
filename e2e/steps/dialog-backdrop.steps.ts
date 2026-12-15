// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { When, Then } = createBdd(test);

const DIALOG_TIMEOUT_MS = 10_000;
const BACKDROP_POINT = { x: 5, y: 5 };

const newFolderDialogOf = (page: Page) => page.getByTestId("new-folder-dialog");

const discardDialogOf = (page: Page) => page.getByTestId("discard-changes-dialog");

When("Anna types {string} as the folder name", async ({ page }, name: string) => {
  await newFolderDialogOf(page).getByTestId("new-folder-name").fill(name);
});

When("Anna clicks the backdrop outside the New folder dialog", async ({ page }) => {
  await page.mouse.click(BACKDROP_POINT.x, BACKDROP_POINT.y);
});

When("Anna clicks inside the New folder dialog", async ({ page }) => {
  await newFolderDialogOf(page).getByRole("heading").first().click();
});

When("Anna chooses Keep editing", async ({ page }) => {
  await discardDialogOf(page).getByTestId("discard-changes-keep-editing").click();
});

When("Anna chooses Discard", async ({ page }) => {
  await discardDialogOf(page).getByTestId("discard-changes-confirm").click();
});

Then("Anna is asked to discard her changes", async ({ page }) => {
  await expect(discardDialogOf(page)).toBeVisible({ timeout: DIALOG_TIMEOUT_MS });
});

Then("the folder name field shows {string}", async ({ page }, name: string) => {
  await expect(newFolderDialogOf(page).getByTestId("new-folder-name")).toHaveValue(name);
});
