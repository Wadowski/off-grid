// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { openIn } from "./desktop-note-editor.steps.js";

const { When, Then } = createBdd(test);

const PHONE_VIEWPORT = { width: 375, height: 812 };
const RESULT_TIMEOUT_MS = 15_000;
const MAX_RESULT_PAGES = 100;
const NO_PEOPLE_FOUND = "No people found.";
const SHARE_BUTTON_NAME = "Share";
const LOAD_MORE_NAME = "Load more";
const SHARE_TARGETS_PATH = "/notes/share-targets";
const SHARE_RESULTS_SKELETON_ID = "share-results-skeleton";

const levelValueOf = (label: string): string => (label === "Can edit" ? "edit" : "view");

const dialogOf = (page: Page): Locator => page.getByTestId("note-share-dialog");

const userIdOf = async (world: ScenarioWorld, name: string): Promise<string> =>
  (await sessionOf(world, name)).userId;

const targetOptionOf = (page: Page, userId: string): Locator =>
  dialogOf(page).locator(`[data-testid="share-target-option"][data-user-id="${userId}"]`);

const shareRowOf = (page: Page, userId: string): Locator =>
  dialogOf(page).locator(`[data-testid="share-row"][data-user-id="${userId}"]`);

const loadMoreOf = (page: Page): Locator =>
  dialogOf(page).getByRole("button", { name: LOAD_MORE_NAME, exact: true });

const shareButtonOf = (page: Page): Locator =>
  dialogOf(page).getByRole("button", { name: SHARE_BUTTON_NAME, exact: true });

const isShareTargetsRequest = (url: string, query?: string): boolean => {
  const parsed = new URL(url);
  return (
    parsed.pathname.endsWith(SHARE_TARGETS_PATH) &&
    (query === undefined || parsed.searchParams.get("query") === query)
  );
};

const waitForSettledResults = async (page: Page): Promise<void> => {
  await expect(dialogOf(page).getByTestId(SHARE_RESULTS_SKELETON_ID)).toHaveCount(0, {
    timeout: RESULT_TIMEOUT_MS,
  });
  await expect(async () => {
    const loadMore = loadMoreOf(page);
    if ((await loadMore.count()) > 0 && (await loadMore.isDisabled())) {
      throw new Error("A page of share targets is still loading.");
    }
  }).toPass({ timeout: RESULT_TIMEOUT_MS });
};

const clickLoadMore = async (page: Page): Promise<void> => {
  const loaded = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" &&
      isShareTargetsRequest(response.url()) &&
      new URL(response.url()).searchParams.has("cursor"),
  );
  await loadMoreOf(page).click();
  expect((await loaded).ok()).toBe(true);
  await waitForSettledResults(page);
};

const revealTargetOption = async (page: Page, userId: string): Promise<Locator> => {
  const option = targetOptionOf(page, userId);
  for (let loaded = 0; loaded < MAX_RESULT_PAGES; loaded++) {
    await waitForSettledResults(page);
    if ((await option.count()) > 0) {
      return option;
    }
    if ((await loadMoreOf(page).count()) === 0) {
      break;
    }
    await clickLoadMore(page);
  }
  throw new Error("The share dialog does not offer this person.");
};

const loadEveryTarget = async (page: Page): Promise<void> => {
  await waitForSettledResults(page);
  for (let loaded = 0; loaded < MAX_RESULT_PAGES; loaded++) {
    if ((await loadMoreOf(page).count()) === 0) {
      return;
    }
    await clickLoadMore(page);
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
  await waitForSettledResults(page);
  await expect(
    dialogOf(page)
      .getByTestId("share-target-results")
      .or(dialogOf(page).getByText(NO_PEOPLE_FOUND, { exact: true })),
  ).toBeVisible({ timeout: RESULT_TIMEOUT_MS });
});

When(
  /^(?:Anna|Ben) chooses "([^"]*)" in the share dialog$/,
  async ({ page, world }, name: string) => {
    const option = await revealTargetOption(page, await userIdOf(world, name));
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
