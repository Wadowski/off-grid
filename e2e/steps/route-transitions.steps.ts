// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { rowActivatorNamed } from "../support/files-table.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_WIDTH = 1280;
const DESKTOP_HEIGHT = 800;
const SCROLL_OFFSET_PX = 400;
const INSTANT_TRANSITION_SECONDS = 0.075;
const ROUTE_TIMEOUT_MS = 10_000;
const MONTH_VIEW_PATH = "/calendar/month";
const LAST_ENTRY_NAME = "Entry 40";

type RouteTransitionRecord = { motion: string; newPageSeconds: number | null };

const recordedScrollOf = new WeakMap<Page, number>();

const mainHeadingOf = (page: Page): Locator => page.locator("main h1").first();

const calendarViewGroupOf = (page: Page): Locator =>
  page.getByRole("group", { name: "Calendar view" });

const installRouteTransitionRecorder = (): void => {
  const recorder = window as unknown as {
    __ogRouteTransitionLog?: RouteTransitionRecord[];
  };
  if (
    recorder.__ogRouteTransitionLog !== undefined ||
    typeof document.startViewTransition !== "function"
  ) {
    return;
  }
  const log: RouteTransitionRecord[] = [];
  recorder.__ogRouteTransitionLog = log;
  const startViewTransition = document.startViewTransition.bind(document);
  document.startViewTransition = (callback) => {
    const transition = startViewTransition(callback);
    const record: RouteTransitionRecord = {
      motion: document.documentElement.dataset.routeMotion ?? "",
      newPageSeconds: null,
    };
    log.push(record);
    transition.ready.then(
      () => {
        record.newPageSeconds = parseFloat(
          getComputedStyle(document.documentElement, "::view-transition-new(og-main)")
            .animationDuration,
        );
      },
      () => undefined,
    );
    return transition;
  };
};

const removeStartViewTransition = (): void => {
  Object.defineProperty(document, "startViewTransition", { value: undefined, configurable: true });
};

const readRouteTransitions = (page: Page): Promise<RouteTransitionRecord[]> =>
  page.evaluate(
    () =>
      (window as unknown as { __ogRouteTransitionLog?: RouteTransitionRecord[] })
        .__ogRouteTransitionLog ?? [],
  );

const lastRouteMotionOf = (page: Page): Promise<string> =>
  page.evaluate(() => document.documentElement.dataset.routeMotion ?? "");

const lastTransitionOf = async (page: Page): Promise<RouteTransitionRecord> => {
  await expect
    .poll(async () => (await readRouteTransitions(page)).length, { timeout: ROUTE_TIMEOUT_MS })
    .toBeGreaterThan(0);
  const records = await readRouteTransitions(page);
  const last = records[records.length - 1];
  if (last === undefined) {
    throw new Error("No view transition was started.");
  }
  return last;
};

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
  recordedScrollOf.set(page, await scrollYOf(page));
});

Then("the page change fades", async ({ page }) => {
  const transition = await lastTransitionOf(page);
  expect(transition.motion, "the page change should fade").toBe("fade");
});

Then("the page change slides forward", async ({ page }) => {
  await expect.poll(() => lastRouteMotionOf(page)).toBe("slide-forward");
});

Then("the page change slides back", async ({ page }) => {
  await expect.poll(() => lastRouteMotionOf(page)).toBe("slide-back");
});

Then("the page change does not animate", async ({ page }) => {
  const transition = await lastTransitionOf(page);
  expect(transition.motion, "the page change should still be marked as a fade").toBe("fade");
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

Then("the files list is scrolled to where Anna left it", async ({ page }) => {
  const expected = recordedScrollOf.get(page);
  if (expected === undefined) {
    throw new Error("The files list was not scrolled in this scenario.");
  }
  await expect.poll(() => scrollYOf(page), { timeout: ROUTE_TIMEOUT_MS }).toBe(expected);
});

Then("the page is scrolled to the top", async ({ page }) => {
  await expect.poll(() => scrollYOf(page), { timeout: ROUTE_TIMEOUT_MS }).toBe(0);
});

Then("the focus is on the heading of the calendar month view", async ({ page }) => {
  await expect(mainHeadingOf(page)).toBeFocused({ timeout: ROUTE_TIMEOUT_MS });
});
