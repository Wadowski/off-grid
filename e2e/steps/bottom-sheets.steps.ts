// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi } from "../support/web-session.js";

const { When, Then } = createBdd(test);

const PHONE_VIEWPORT = { width: 390, height: 844 };
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const AGENDA_PATH = "/calendar/agenda";
const EVENT_PREFIX = "/calendar/event/";
const NO_MOTION_SECONDS = 0.001;
const PAST_THRESHOLD_RATIO = 0.6;
const SHORT_DRAG_RATIO = 0.06;
const DRAG_STEPS = 12;

const openDialogOf = (page: Page): Locator => page.locator("dialog[open]");

const sheetHandleOf = (page: Page): Locator => page.getByTestId("dialog-sheet-handle");

const notificationsModalOf = (page: Page): Locator => page.getByTestId("notifications-modal");

const eventIdOf = (world: ScenarioWorld, title: string): string => {
  const id = world.eventDetails?.eventIds[title];
  if (id === undefined) {
    throw new Error(`The event "${title}" was not set up in this scenario.`);
  }
  return id;
};

const dragSheetDown = async (page: Page, ratio: number): Promise<void> => {
  await expect
    .poll(() => sheetBottomOf(page))
    .toBeCloseTo(await page.evaluate(() => window.innerHeight), 0);
  const handle = await sheetHandleOf(page).boundingBox();
  const sheet = await openDialogOf(page).boundingBox();
  if (handle === null || sheet === null) {
    throw new Error("The bottom sheet and its drag handle must be on screen to drag it.");
  }
  const x = handle.x + handle.width / 2;
  const y = handle.y + handle.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + sheet.height * ratio, { steps: DRAG_STEPS });
  await page.mouse.up();
};

const sheetBottomOf = async (page: Page): Promise<number> => {
  const sheet = await openDialogOf(page).boundingBox();
  return (sheet?.y ?? 0) + (sheet?.height ?? 0);
};

const longestTransitionSeconds = (locator: Locator): Promise<number> =>
  locator.evaluate((element) =>
    Math.max(
      ...getComputedStyle(element)
        .transitionDuration.split(",")
        .map((value) => parseFloat(value)),
    ),
  );

When(
  "I open the delete confirmation for the event {string} on a phone",
  async ({ page, world }, title: string) => {
    await page.setViewportSize(PHONE_VIEWPORT);
    await page.goto(`${webBaseUrl()}${EVENT_PREFIX}${eventIdOf(world, title)}`);
    await page.getByRole("button", { name: "Delete event", exact: true }).click();
    await expect(page.getByTestId("delete-event-confirm")).toBeVisible();
  },
);

When("Anna drags the sheet down past the threshold", async ({ page }) => {
  await dragSheetDown(page, PAST_THRESHOLD_RATIO);
});

When("Anna drags the sheet down a short distance", async ({ page }) => {
  await dragSheetDown(page, SHORT_DRAG_RATIO);
});

When("Anna opens the notifications from the bell on a desktop", async ({ page, world }) => {
  const anna = world.people?.anna;
  if (anna === undefined) {
    throw new Error("Anna is not signed in in this scenario.");
  }
  await signInThroughUi(page, { email: anna.email, password: anna.password, displayName: "Anna" });
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await page.goto(`${webBaseUrl()}${AGENDA_PATH}`);
  await page.getByTestId("header-bell").click();
  await expect(openDialogOf(page)).toBeVisible();
});

Then("the open dialog is a bottom sheet with a drag handle", async ({ page }) => {
  await expect(openDialogOf(page)).toHaveClass(/og-dialog-sheet/);
  await expect(sheetHandleOf(page)).toBeVisible();
  await expect
    .poll(() => sheetBottomOf(page))
    .toBeCloseTo(await page.evaluate(() => window.innerHeight), 0);
  const sheet = await openDialogOf(page).boundingBox();
  expect(sheet?.y ?? 0).toBeGreaterThan(0);
});

Then("the open dialog has no drag handle", async ({ page }) => {
  await expect(openDialogOf(page)).not.toHaveClass(/og-dialog-sheet/);
  await expect(sheetHandleOf(page)).toBeHidden();
});

Then("the open dialog does not slide", async ({ page }) => {
  const seconds = await longestTransitionSeconds(openDialogOf(page));
  expect(seconds).toBeLessThan(NO_MOTION_SECONDS);
});

Then("the notifications modal is open", async ({ page }) => {
  await expect(notificationsModalOf(page)).toBeVisible();
});

Then("the sheet is back in its open position", async ({ page }) => {
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  await expect.poll(() => sheetBottomOf(page)).toBeCloseTo(viewportHeight, 0);
});

Then("the focus is back on the notifications bell", async ({ page }) => {
  await expect(page.getByTestId("header-bell")).toBeFocused();
});
