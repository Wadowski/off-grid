// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { createWebAccount, signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const PHONE_VIEWPORT = { width: 390, height: 844 };
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const SHEET_HEIGHT_TOLERANCE_PX = 2;
const SHEET_TOP_GAP_PX = 40;
const OUTSIDE_CLICK_OFFSET_PX = 5;

const searchDialogOf = (page: Page): Locator => page.getByTestId("search-dialog");

const searchFieldOf = (page: Page): Locator =>
  searchDialogOf(page).getByRole("searchbox", { name: "Search events, notes and files" });

const headerSearchOf = (page: Page): Locator => page.getByTestId("header-search");

const headerSearchIconOf = (page: Page): Locator => page.getByTestId("header-search-icon");

const searchDialogCloseOf = (page: Page): Locator => page.getByTestId("search-dialog-close");

const openSearchWithShortcut = async (page: Page): Promise<void> => {
  await page.keyboard.press("Control+K");
  await expect(searchDialogOf(page)).toBeVisible();
};

const sheetHeightDifferenceOf = async (page: Page): Promise<number> => {
  const box = await searchDialogOf(page).boundingBox();
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  return Math.abs((box?.height ?? 0) - (viewportHeight - SHEET_TOP_GAP_PX));
};

Given("I am signed in as {string} on a phone", async ({ page, world }, name: string) => {
  const account = await createWebAccount(world.api, name);
  await signInThroughUi(page, account);
  await page.setViewportSize(PHONE_VIEWPORT);
});

Given("I have opened the search dialog", async ({ page }) => {
  await openSearchWithShortcut(page);
});

Given("I have opened the search dialog from the header field", async ({ page }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await headerSearchOf(page).click();
  await expect(searchDialogOf(page)).toBeVisible();
});

Given("I have opened the search sheet", async ({ page }) => {
  await headerSearchIconOf(page).click();
  await expect(searchDialogOf(page)).toBeVisible();
});

When("I press Ctrl+K", async ({ page }) => {
  await page.keyboard.press("Control+K");
});

When("I press Cmd+K", async ({ page }) => {
  await page.keyboard.press("Meta+K");
});

When("I press Escape", async ({ page }) => {
  await page.keyboard.press("Escape");
});

When("I open the search dialog", async ({ page }) => {
  await openSearchWithShortcut(page);
});

When("I tap the search icon in the header", async ({ page }) => {
  await headerSearchIconOf(page).click();
});

When("I click the search field in the header", async ({ page }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await headerSearchOf(page).click();
});

When("I click outside the search dialog", async ({ page }) => {
  const box = await searchDialogOf(page).boundingBox();
  if (box === null) {
    throw new Error("The search dialog must be on screen to click outside it.");
  }
  await page.mouse.click(OUTSIDE_CLICK_OFFSET_PX, OUTSIDE_CLICK_OFFSET_PX);
});

When("I tap the close button", async ({ page }) => {
  await searchDialogCloseOf(page).click();
});

Then("the search dialog opens with the search field focused", async ({ page }) => {
  await expect(searchDialogOf(page)).toBeVisible();
  await expect(searchFieldOf(page)).toBeFocused();
});

Then("the search opens as a full-height sheet with the search field focused", async ({ page }) => {
  await expect(searchDialogOf(page)).toHaveClass(/og-dialog-sheet-full/);
  await expect(searchFieldOf(page)).toBeFocused();
  await expect
    .poll(() => sheetHeightDifferenceOf(page))
    .toBeLessThanOrEqual(SHEET_HEIGHT_TOLERANCE_PX);
});

Then("I see a hint that says what I can search for", async ({ page }) => {
  const hint = page.getByTestId("search-dialog-hint");
  await expect(hint).toBeVisible();
  await expect(hint).toContainText("Find events, notes and files");
});

Then("I see no results", async ({ page }) => {
  await expect(page.getByRole("listbox")).toHaveCount(0);
});

Then("the search dialog closes", async ({ page }) => {
  await expect(searchDialogOf(page)).toHaveCount(0);
});

Then("the search sheet closes", async ({ page }) => {
  await expect(searchDialogOf(page)).toHaveCount(0);
});

Then("the header search field has focus", async ({ page }) => {
  await expect(headerSearchOf(page)).toBeFocused();
});
