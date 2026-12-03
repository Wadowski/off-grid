// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { rowActivatorNamed } from "../support/files-table.js";
import { webBaseUrl } from "../support/stack.js";
import {
  INSTANT_TRANSITION_SECONDS,
  installRouteTransitionRecorder,
  lastTransitionOf,
  removeStartViewTransition,
  ROUTE_TIMEOUT_MS,
} from "../support/route-transition-recorder.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_WIDTH = 1280;
const DESKTOP_HEIGHT = 800;
const SCROLL_OFFSET_PX = 400;
const MONTH_VIEW_PATH = "/calendar/month";
const LAST_ENTRY_NAME = "Entry 40";

const mainHeadingOf = (page: Page): Locator => page.locator("main h1").first();

const calendarViewGroupOf = (page: Page): Locator =>
  page.getByRole("group", { name: "Calendar view" });

const lastRouteMotionOf = (page: Page): Promise<string> =>
  page.evaluate(() => document.documentElement.dataset.routeMotion ?? "");

const scrollYOf = (page: Page): Promise<number> => page.evaluate(() => window.scrollY);

const openCalendarAgenda = async (page: Page): Promise<void> => {
  await page.setViewportSize({ width: DESKTOP_WIDTH, height: DESKTOP_HEIGHT });
  await page.goto(`${webBaseUrl()}/calendar/agenda`);
};

Given("the browser does not support view transitions", async ({ page }) => {
  await page.addInitScript(removeStartViewTransition);
});

When("Anna opens the calendar agenda on a desktop screen", async ({ page }) => {
  await openCalendarAgenda(page);
});

When("Anna switches the calendar to the month view", async ({ page }) => {
  await page.evaluate(installRouteTransitionRecorder);
  await calendarViewGroupOf(page).getByRole("button", { name: "Month", exact: true }).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(MONTH_VIEW_PATH);
});

When("Anna scrolls the files list down", async ({ page }) => {
  await expect(rowActivatorNamed(page, LAST_ENTRY_NAME)).toBeVisible({ timeout: ROUTE_TIMEOUT_MS });
  await page.evaluate((offset) => window.scrollTo(0, offset), SCROLL_OFFSET_PX);
  await expect.poll(() => scrollYOf(page)).toBeGreaterThan(0);
});

Then("the calendar view body fades", async ({ page }) => {
  const transition = await lastTransitionOf(page);
  expect(transition.motion, "the calendar view body should fade").toBe("view-fade");
});

Then("the page change slides forward", async ({ page }) => {
  await expect.poll(() => lastRouteMotionOf(page)).toBe("slide-forward");
});

Then("the page change slides back", async ({ page }) => {
  await expect.poll(() => lastRouteMotionOf(page)).toBe("slide-back");
});

Then("the page change does not animate", async ({ page }) => {
  const transition = await lastTransitionOf(page);
  expect(transition.motion, "the view switch should still be marked as a view fade").toBe(
    "view-fade",
  );
  await expect
    .poll(async () => (await lastTransitionOf(page)).newPageSeconds, {
      timeout: ROUTE_TIMEOUT_MS,
    })
    .toBeLessThanOrEqual(INSTANT_TRANSITION_SECONDS);
});

Then("the calendar month view is shown", async ({ page }) => {
  await expect.poll(() => new URL(page.url()).pathname).toBe(MONTH_VIEW_PATH);
  await expect(page.locator('[data-testid^="month-desktop-cell-"]').first()).toBeVisible();
});

Then("the page is scrolled to the top", async ({ page }) => {
  await expect.poll(() => scrollYOf(page), { timeout: ROUTE_TIMEOUT_MS }).toBe(0);
});

Then("the focus is on the heading of the calendar month view", async ({ page }) => {
  await expect(mainHeadingOf(page)).toBeFocused({ timeout: ROUTE_TIMEOUT_MS });
});
