// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { clickLoadMore } from "../support/share-targets/click-load-more.js";
import { loadMoreOf } from "../support/share-targets/load-more-of.js";
import { revealShareTarget } from "../support/share-targets/reveal-share-target.js";
import { waitForSettledResults } from "../support/share-targets/wait-for-settled-results.js";
import { userIdOf } from "../support/user-id-of.js";
import { openIn } from "./desktop-note-editor.steps.js";

const { When, Then } = createBdd(test);

const PHONE_VIEWPORT = { width: 375, height: 812 };
const RESULT_TIMEOUT_MS = 15_000;
const MAX_RESULT_PAGES = 100;
const NO_PEOPLE_FOUND = "No people found.";
const SHARE_BUTTON_NAME = "Share";
const SHARE_TARGETS_PATH = "/notes/share-targets";

const levelValueOf = (label: string): string => (label === "Can edit" ? "edit" : "view");

const dialogOf = (page: Page): Locator => page.getByTestId("note-share-dialog");

const targetOptionOf = (page: Page, userId: string): Locator =>
  dialogOf(page).locator(`[data-testid="share-target-option"][data-user-id="${userId}"]`);

const shareRowOf = (page: Page, userId: string): Locator =>
  dialogOf(page).locator(`[data-testid="share-row"][data-user-id="${userId}"]`);

const shareButtonOf = (page: Page): Locator =>
  dialogOf(page).getByRole("button", { name: SHARE_BUTTON_NAME, exact: true });

const isShareTargetsRequest = (url: string, query?: string): boolean => {
  const parsed = new URL(url);
  return (
    parsed.pathname.endsWith(SHARE_TARGETS_PATH) &&
    (query === undefined || parsed.searchParams.get("query") === query)
  );
};

const loadEveryTarget = async (page: Page): Promise<void> => {
  await waitForSettledResults(dialogOf(page));
  for (let loaded = 0; loaded < MAX_RESULT_PAGES; loaded++) {
    if ((await loadMoreOf(dialogOf(page)).count()) === 0) {
      return;
    }
    await clickLoadMore(dialogOf(page));
  }
  throw new Error("The search lists more people than this scenario can check.");
};

When(
  /^(?:Anna|Ben) opens the note "([^"]*)" on a desktop screen$/,
  async ({ page, world }, title: string) => {
    await openIn(page, world, title);
  },
);

When(
  /^(?:Anna|Ben) opens the note "([^"]*)" on a phone screen$/,
  async ({ page, world }, title: string) => {
    await openIn(page, world, title, PHONE_VIEWPORT);
  },
);

When(/^(?:Anna|Ben) opens the share dialog from the note editor$/, async ({ page }) => {
  await page.getByTestId("note-share-button").click();
  await expect(dialogOf(page)).toBeVisible();
});

When(/^(?:Anna|Ben) searches for people named "([^"]*)"$/, async ({ page }, query: string) => {
  const searched = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" && isShareTargetsRequest(response.url(), query),
  );
  await dialogOf(page).locator('input[name="share-person-search"]').fill(query);
  expect((await searched).ok()).toBe(true);
  await waitForSettledResults(dialogOf(page));
  await expect(
    dialogOf(page)
      .getByTestId("share-target-results")
      .or(dialogOf(page).getByText(NO_PEOPLE_FOUND, { exact: true })),
  ).toBeVisible({ timeout: RESULT_TIMEOUT_MS });
});

When(
  /^(?:Anna|Ben) chooses "([^"]*)" in the share dialog$/,
  async ({ page, world }, name: string) => {
    const option = await revealShareTarget(dialogOf(page), await userIdOf(world, name));
    await option.click();
    await expect(option).toHaveAttribute("aria-pressed", "true");
  },
);

When(
  /^(?:Anna|Ben) chooses "(Can view|Can edit)" as the access level in the share dialog$/,
  async ({ page }, label: string) => {
    await dialogOf(page)
      .getByTestId(`segmented-option-${levelValueOf(label)}`)
      .click();
  },
);

When(/^(?:Anna|Ben) clicks the button "Share" in the share dialog$/, async ({ page }) => {
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      new URL(response.url()).pathname.endsWith("/shares"),
  );
  await shareButtonOf(page).click();
  expect((await saved).ok()).toBe(true);
});

When(
  /^(?:Anna|Ben) changes the access of "([^"]*)" to "(Can view|Can edit)" in the share dialog$/,
  async ({ page, world }, name: string, label: string) => {
    const row = shareRowOf(page, await userIdOf(world, name));
    const saved = page.waitForResponse((response) => response.request().method() === "PATCH");
    await row.locator("select").selectOption(levelValueOf(label));
    expect((await saved).ok()).toBe(true);
  },
);

When(
  /^(?:Anna|Ben) removes "([^"]*)" from the share dialog$/,
  async ({ page, world }, name: string) => {
    const row = shareRowOf(page, await userIdOf(world, name));
    const removed = page.waitForResponse((response) => response.request().method() === "DELETE");
    await row.getByRole("button").click();
    expect((await removed).ok()).toBe(true);
  },
);

Then(
  /^the share dialog lists "([^"]*)" with the access "(Can view|Can edit)"$/,
  async ({ page, world }, name: string, label: string) => {
    await expect(shareRowOf(page, await userIdOf(world, name)).locator("select")).toHaveValue(
      levelValueOf(label),
    );
  },
);

Then(/^the share dialog shows "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(dialogOf(page).getByText(text, { exact: true })).toBeVisible();
});

Then(/^the share dialog does not offer "([^"]*)" again$/, async ({ page, world }, name: string) => {
  await loadEveryTarget(page);
  await expect(targetOptionOf(page, await userIdOf(world, name))).toHaveCount(0);
});

Then(/^the share dialog shows the owner "([^"]*)"$/, async ({ page }, owner: string) => {
  await expect(page.getByTestId("share-owner-line")).toContainText(owner);
});

Then("the share dialog is shown as a bottom sheet", async ({ page }) => {
  await expect(dialogOf(page)).toHaveClass(/og-dialog-sheet/);
});

Then("the note editor shows no share button", async ({ page }) => {
  await expect(page.getByTestId("note-share-button")).toHaveCount(0);
});

Then('the note editor shows no "Shared" chip', async ({ page }) => {
  await expect(page.getByTestId("note-shared-chip")).toHaveCount(0);
});
