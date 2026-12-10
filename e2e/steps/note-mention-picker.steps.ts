// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { Then, When } = createBdd(test);

const RAW_EDITOR_TEST_ID = "note-raw-editor";
const PICKER_TEST_ID = "mention-picker";
const PREVIEW_TEST_ID = "markdown-preview";
const CHIP_TEST_ID = "mention-chip";

const pickerOption = (page: Page, name: string): Locator =>
  page.getByRole("option", { name, exact: true });

const rawEditorOf = (page: Page): Locator => page.getByTestId(RAW_EDITOR_TEST_ID);

Then(/^Anna sees the people picker listing "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(pickerOption(page, name)).toBeVisible();
});

Then(/^Anna sees the people picker without "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(pickerOption(page, name)).toHaveCount(0);
});

Then("Anna sees no people picker", async ({ page }) => {
  await expect(page.getByTestId(PICKER_TEST_ID)).toHaveCount(0);
});

When("Anna presses Enter in the people picker", async ({ page }) => {
  await rawEditorOf(page).press("Enter");
});

When("Anna closes the people picker with Escape", async ({ page }) => {
  await rawEditorOf(page).press("Escape");
});

When(/^Anna taps "([^"]*)" in the people picker$/, async ({ page }, name: string) => {
  await pickerOption(page, name).click();
});

Then(/^the editor text reads "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(rawEditorOf(page)).toHaveValue(text);
});

Then(/^Anna sees the name chip "([^"]*)" in the preview$/, async ({ page }, text: string) => {
  await expect(page.getByTestId(PREVIEW_TEST_ID).getByTestId(CHIP_TEST_ID)).toHaveText(text);
});
