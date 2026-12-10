// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import type { WebAccount } from "../support/web-session.js";

const { When, Then } = createBdd(test);

const NOTES_PATH_PATTERN = /^\/notes(\/.*)?$/;
const SIGN_IN_PATH = "/sign-in";

const accountOf = (world: ScenarioWorld): WebAccount => {
  if (world.ownAccount === undefined) {
    throw new Error("No web account has been created for this scenario.");
  }
  return world.ownAccount;
};

const submitSignInForm = async (page: Page, account: WebAccount): Promise<void> => {
  await page.getByTestId("sign-in-email").fill(account.email);
  await page.getByTestId("sign-in-password").fill(account.password);
  await page.getByTestId("sign-in-submit").click();
};

When("I open Notes from the navigation", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/`);
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Notes", exact: true })
    .click();
  await expect.poll(() => new URL(page.url()).pathname).toMatch(NOTES_PATH_PATTERN);
});

When("I open the notes page", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/notes`);
});

Then("I see the notes page", async ({ page }) => {
  await expect.poll(() => new URL(page.url()).pathname).toMatch(NOTES_PATH_PATTERN);
  await expect(page.getByTestId("collections-rail")).toBeVisible();
});

Then("after signing in I land on the notes page", async ({ page, world }) => {
  await page.waitForURL(`${webBaseUrl()}${SIGN_IN_PATH}`);
  await submitSignInForm(page, accountOf(world));
  await page.waitForURL((url) => NOTES_PATH_PATTERN.test(url.pathname));
  expect(new URL(page.url()).pathname).toMatch(NOTES_PATH_PATTERN);
});
