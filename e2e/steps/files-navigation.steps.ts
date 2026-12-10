// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { FILES_PATH_PATTERN, openFromMainNavigation } from "../support/main-navigation.js";
import { ownAccountOf } from "../support/own-account.js";
import { submitSignInForm } from "../support/sign-in-form.js";
import { webBaseUrl } from "../support/stack.js";

const { When, Then } = createBdd(test);

const FILES_PATH = "/files";
const SIGN_IN_PATH = "/sign-in";

When("I open {string} from the navigation", async ({ page }, destination: string) => {
  await openFromMainNavigation(page, destination);
});

When("I open {string} from the Apps list", async ({ page }, label: string) => {
  await page.getByTestId("apps-list").getByRole("link", { name: label }).click();
});

When("I open the Files page", async ({ page }) => {
  await page.goto(`${webBaseUrl()}${FILES_PATH}`);
});

Then("I see the Files page", async ({ page }) => {
  await expect(page.getByTestId("files-page")).toBeVisible();
});

Then(/^I see the personal drive "([^"]*)" as the heading$/, async ({ page }, name: string) => {
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
});

Then("the sidebar marks {string} as the current page", async ({ page }, label: string) => {
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: label }),
  ).toHaveAttribute("aria-current", "page");
});

Then("after signing in I land on the Files page", async ({ page, world }) => {
  await page.waitForURL(`${webBaseUrl()}${SIGN_IN_PATH}`);
  await submitSignInForm(page, ownAccountOf(world));
  await page.waitForURL((url) => FILES_PATH_PATTERN.test(url.pathname));
  expect(new URL(page.url()).pathname).toMatch(FILES_PATH_PATTERN);
});
