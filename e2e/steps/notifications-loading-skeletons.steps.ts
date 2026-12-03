// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page, Route } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { registryOf } from "../support/held-get-registry.js";
import { holdGetUntilReleased } from "../support/hold-get-until-released.js";
import { releaseHeld } from "../support/release-held-get.js";
import { expect, test, type ScenarioWorld } from "../support/fixtures.js";
import type { SignedInPerson } from "../support/factories/notifications.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Loading skeletons for notifications";
const INBOX_KEY = "notifications-inbox";
const INBOX_ROUTE = /\/api\/me\/notifications(\?.*)?$/;
const PAGE_TEST_ID = "notifications-page";
const POPOVER_TEST_ID = "notifications-popover";
const MODAL_TEST_ID = "notifications-modal";
const SKELETON_TEST_ID = "notifications-skeleton";
const ROW_SKELETON_TEST_ID = "notification-row-skeleton";
const CARD_TEST_ID = "notification-card";
const ERROR_STATE_TEST_ID = "notifications-error-state";
const RETRY_TEST_ID = "notifications-retry";
const EMPTY_STATE_TEST_ID = "notifications-empty-state";
const NOTIFICATIONS_PATH = "/notifications";
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const LOADING_TEXT = /Loading notifications/;
const HEIGHT_TOLERANCE_PX = 1;

const rowHeightOnPage = new WeakMap<Page, number>();

const annaOf = (world: ScenarioWorld): SignedInPerson => {
  const anna = world.people?.anna;
  if (anna === undefined) {
    throw new Error("Anna is not signed in in this scenario.");
  }
  return anna;
};

const pageOf = (page: Page): Locator => page.getByTestId(PAGE_TEST_ID);

const isRequestFromNotificationsPage = (route: Route): boolean =>
  new URL(route.request().frame().url()).pathname.startsWith(NOTIFICATIONS_PATH);

const failFirstThenHold = async (page: Page, key: string, pattern: RegExp): Promise<void> => {
  const released = new Promise<void>((resolve) => {
    registryOf(page).set(key, resolve);
  });
  let failed = false;
  await page.route(pattern, async (route) => {
    if (route.request().method() !== "GET" || !isRequestFromNotificationsPage(route)) {
      await route.continue();
      return;
    }
    if (!failed) {
      failed = true;
      await route.abort();
      return;
    }
    await released;
    await route.continue();
  });
};

const openPageOnDesktop = async (page: Page, anna: SignedInPerson): Promise<void> => {
  await signInThroughUi(page, { email: anna.email, password: anna.password, displayName: "Anna" });
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await page.goto(`${webBaseUrl()}${NOTIFICATIONS_PATH}`);
  await expect(pageOf(page)).toBeVisible();
};

Given("the notifications inbox loads slowly", async ({ page }) => {
  await holdGetUntilReleased(page, INBOX_KEY, INBOX_ROUTE);
});

Given("the notifications inbox fails to load once and then loads slowly", async ({ page }) => {
  await failFirstThenHold(page, INBOX_KEY, INBOX_ROUTE);
});

When(
  "Anna opens the notifications page on a desktop screen while the inbox loads",
  async ({ page, world }) => {
    await openPageOnDesktop(page, annaOf(world));
  },
);

When("the notifications inbox finishes loading", async ({ page }) => {
  releaseHeld(page, INBOX_KEY);
});

When("Anna chooses to try loading the notifications again", async ({ page }) => {
  await pageOf(page).getByTestId(RETRY_TEST_ID).click();
});

When("the notification row skeleton height is recorded", async ({ page }) => {
  const box = await pageOf(page).getByTestId(ROW_SKELETON_TEST_ID).first().boundingBox();
  expect(box, "the notification row skeleton has no box").not.toBeNull();
  rowHeightOnPage.set(page, box?.height ?? 0);
});

Then("the notifications page shows the notification row skeleton", async ({ page }) => {
  await expect(pageOf(page).getByTestId(SKELETON_TEST_ID)).toBeVisible();
  await expect(pageOf(page).getByTestId(ROW_SKELETON_TEST_ID)).toHaveCount(3);
  await captureScreen(page, "notifications-page-loading", FEATURE);
});

Then("the notifications popover shows the notification row skeleton", async ({ page }) => {
  const popover = page.getByTestId(POPOVER_TEST_ID);
  await expect(popover.getByTestId(SKELETON_TEST_ID)).toBeVisible();
  await expect(popover.getByTestId(ROW_SKELETON_TEST_ID)).toHaveCount(5);
  await captureScreen(page, "notifications-popover-loading", FEATURE, undefined, { phone: false });
});

Then("the notifications modal shows the notification row skeleton", async ({ page }) => {
  const modal = page.getByTestId(MODAL_TEST_ID);
  await expect(modal.getByTestId(SKELETON_TEST_ID)).toBeVisible();
  await expect(modal.getByTestId(ROW_SKELETON_TEST_ID)).toHaveCount(5);
  await captureScreen(page, "notifications-modal-loading", FEATURE);
});

Then(
  "the first notice card is as tall as the recorded notification row skeleton",
  async ({ page }) => {
    const card = pageOf(page).getByTestId(CARD_TEST_ID).first();
    await expect(card).toBeVisible();
    const box = await card.boundingBox();
    expect(box, "the first notice card has no box").not.toBeNull();
    const recorded = rowHeightOnPage.get(page) ?? Number.NaN;
    expect(Math.abs((box?.height ?? 0) - recorded)).toBeLessThanOrEqual(HEIGHT_TOLERANCE_PX);
  },
);

Then("I do not see any loading text on the notification surfaces", async ({ page }) => {
  await expect(page.getByText(LOADING_TEXT)).toHaveCount(0);
});

Then("the notifications page shows the notifications error with a retry", async ({ page }) => {
  const errorState = pageOf(page).getByTestId(ERROR_STATE_TEST_ID);
  await expect(errorState).toBeVisible();
  await expect(errorState.getByTestId(RETRY_TEST_ID)).toBeVisible();
});

Then("the notifications page tells her she is all caught up", async ({ page }) => {
  await expect(pageOf(page).getByTestId(EMPTY_STATE_TEST_ID)).toContainText(
    "You are all caught up",
  );
});
