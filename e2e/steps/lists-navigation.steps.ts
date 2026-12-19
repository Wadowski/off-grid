// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { LISTS_PATH_PATTERN } from "../support/main-navigation.js";
import { ownAccountOf } from "../support/own-account.js";
import { submitSignInForm } from "../support/sign-in-form.js";
import { webBaseUrl } from "../support/stack.js";

const { When, Then } = createBdd(test);

const SIGN_IN_PATH = "/sign-in";
const LISTS_PATH = "/lists";

When("I open the lists page", async ({ page }) => {
  await page.goto(`${webBaseUrl()}${LISTS_PATH}`);
});

When("I open the list {string} in Lists", async ({ page }, listName: string) => {
  await page.goto(`${webBaseUrl()}${LISTS_PATH}/${encodeURIComponent(listName.toLowerCase())}`);
});

Then("I see the lists page", async ({ page }) => {
  await expect.poll(() => new URL(page.url()).pathname).toMatch(LISTS_PATH_PATTERN);
  await expect(page.getByTestId("lists-page")).toBeVisible();
});

Then("after signing in I land on the lists page", async ({ page, world }) => {
  await page.waitForURL(`${webBaseUrl()}${SIGN_IN_PATH}`);
  await submitSignInForm(page, ownAccountOf(world));
  await page.waitForURL((url) => LISTS_PATH_PATTERN.test(url.pathname));
  expect(new URL(page.url()).pathname).toMatch(LISTS_PATH_PATTERN);
});
