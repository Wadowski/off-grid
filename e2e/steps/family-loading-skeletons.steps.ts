// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { releaseHeld } from "../support/release-held-get.js";
import { holdResponseUntilReleased } from "../support/hold-response-until-released.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Loading skeletons on the family manager screen";
const MEMBERS_ROUTE = "**/api/families/*/members";
const MEMBERS_KEY = "members";
const MANAGER_HEADING = "Family members";
const MEMBER_SKELETON = "family-members-skeleton";
const ACTIONS_SKELETON = "family-manager-actions-skeleton";
const RETRY_BUTTON = "async-resource-retry";
const LOADING_TEXT = /Loading (families|members)/;

const familyIdNamed = (world: ScenarioWorld, name: string): string => {
  const family = world.families.find((created) => created.name === name);
  expect(family, `family "${name}" was not created`).toBeDefined();
  return family?.id ?? "";
};

Given("the family manager members load slowly", async ({ page }) => {
  await holdResponseUntilReleased(page, { key: MEMBERS_KEY, pattern: MEMBERS_ROUTE });
});

Given("the family members fail to load once and then load slowly", async ({ page }) => {
  await holdResponseUntilReleased(page, {
    key: MEMBERS_KEY,
    pattern: MEMBERS_ROUTE,
    failFirst: true,
  });
});

When(
  "I open the family manager for {string} while the members load",
  async ({ page, world }, familyName: string) => {
    await page.goto(`${webBaseUrl()}/settings/families/${familyIdNamed(world, familyName)}`);
    await expect(page.getByRole("heading", { name: MANAGER_HEADING })).toBeVisible();
  },
);

Then("the family manager shows the member skeleton", async ({ page }) => {
  await expect(page.getByTestId(MEMBER_SKELETON)).toBeVisible();
  await captureScreen(page, "family-manager-loading", FEATURE);
});

Then("the family manager heading is visible", async ({ page }) => {
  await expect(page.getByRole("heading", { name: MANAGER_HEADING })).toBeVisible();
  await expect(
    page.getByTestId(ACTIONS_SKELETON).or(page.getByRole("button", { name: "Invite someone" })),
  ).toBeVisible();
});

When("the family members finish loading", async ({ page }) => {
  releaseHeld(page, MEMBERS_KEY);
});

When("I choose Try again", async ({ page }) => {
  await page.getByTestId(RETRY_BUTTON).click();
});

Then("I do not see any loading text on the family screens", async ({ page }) => {
  await expect(page.getByText(LOADING_TEXT)).toHaveCount(0);
});
