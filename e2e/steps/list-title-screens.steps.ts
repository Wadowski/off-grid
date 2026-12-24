// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed } from "../support/factories/calendar-events.js";
import { test } from "../support/fixtures.js";
import {
  listCardTitled,
  listPathOf,
  listTitleField,
  openDesktopPath,
  startNewList,
} from "../support/list-screens.js";

const { When, Then } = createBdd(test);

When(
  /^Anna opens the lists of the family "([^"]*)" on a desktop screen$/,
  async ({ page, world }, family: string) => {
    await openDesktopPath(page, `/lists/family-${familyIdNamed(world, family)}`);
    await expect(page.getByTestId("lists-list-pane")).toBeVisible();
  },
);

When(
  /^Anna opens the list "([^"]*)" on a desktop screen$/,
  async ({ page, world }, title: string) => {
    await openDesktopPath(page, listPathOf(world, title));
    await expect(page.getByTestId("list-detail-header")).toBeVisible();
  },
);

When(/^Anna creates the list "([^"]*)" from the lists page$/, async ({ page }, title: string) => {
  await startNewList(page);
  await page.getByTestId("new-list-title").fill(title);
  await page.getByTestId("new-list-submit").click();
});

When("Anna starts a new list", async ({ page }) => {
  await startNewList(page);
});

When("Anna enters the list title {string}", async ({ page }, title: string) => {
  await listTitleField(page).fill(title);
});

When("Anna confirms the new list", async ({ page }) => {
  await page.getByTestId("new-list-submit").click();
  await expect(page.getByTestId("create-list-dialog")).toHaveCount(0);
});

When("Anna starts renaming the list", async ({ page }) => {
  await page.getByTestId("lists-rename-list").click();
  await expect(page.getByTestId("rename-list-dialog")).toBeVisible();
});

When("Anna confirms the new name", async ({ page }) => {
  await page.getByTestId("rename-list-submit").click();
  await expect(page.getByTestId("rename-list-dialog")).toHaveCount(0);
});

When("Anna renames the list to {string}", async ({ page }, title: string) => {
  await page.getByTestId("lists-rename-list").click();
  await page.getByTestId("rename-list-title").fill(title);
  await page.getByTestId("rename-list-submit").click();
  await expect(page.getByTestId("rename-list-dialog")).toHaveCount(0);
});

Then("the detail of the list {string} is open", async ({ page }, title: string) => {
  await expect(
    page.getByTestId("list-detail-header").getByRole("heading", { name: title }),
  ).toBeVisible();
});

Then("the phone detail of the list {string} is open", async ({ page }, title: string) => {
  await expect(
    page.getByTestId("lists-mobile-detail").getByRole("heading", { name: title }),
  ).toBeVisible();
});

Then("the list detail has the title {string}", async ({ page }, title: string) => {
  await expect(
    page.getByTestId("list-detail-header").getByRole("heading", { name: title, exact: true }),
  ).toBeVisible();
});

Then("the lists pane shows a card titled {string}", async ({ page }, title: string) => {
  await expect(listCardTitled(page, title)).toBeVisible();
});

Then("Ben is not offered to rename the list", async ({ page }) => {
  await expect(page.getByTestId("mobile-item-rows")).toBeVisible();
  await expect(page.getByTestId("lists-rename-list")).toHaveCount(0);
});
