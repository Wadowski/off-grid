// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import type { RouteTransitionRecord } from "./types.js";
import {
  clearRouteTransitionLog,
  INSTANT_TRANSITION_SECONDS,
  installRouteTransitionRecorder,
  lastTransitionOf,
  readRouteTransitions,
  ROUTE_TIMEOUT_MS,
} from "../support/route-transition-recorder.js";
import { webBaseUrl } from "../support/stack.js";

const { When, Then } = createBdd(test);

const DESKTOP_WIDTH = 1280;
const DESKTOP_HEIGHT = 800;
const PHONE_WIDTH = 375;
const PHONE_HEIGHT = 812;
const MID_WEEK_DATE = "2026-06-10";
const NEXT_DAY = "2026-06-11";
const NEXT_PERIOD_DATE = "2026-06-17";
const PHONE_MONTH_CELL_DATE = "2026-06-12";

const calendarViewGroupOf = (page: Page): Locator =>
  page.getByRole("group", { name: "Calendar view" });

const filesViewGroupOf = (page: Page): Locator => page.getByTestId("files-view-controls");

const dateParamOf = (page: Page): string => new URL(page.url()).searchParams.get("date") ?? "";

const openCalendarAt = async (page: Page, width: number, height: number, path: string) => {
  await page.setViewportSize({ width, height });
  await page.goto(`${webBaseUrl()}${path}`);
};

const switchFolderView = async (page: Page, view: "grid" | "list") => {
  await page.evaluate(installRouteTransitionRecorder);
  await clearRouteTransitionLog(page);
  await filesViewGroupOf(page).getByTestId(`segmented-option-${view}`).click();
};

const waitForRecordedTransition = (page: Page): Promise<void> =>
  expect
    .poll(
      () =>
        page.evaluate(
          () =>
            typeof document.startViewTransition !== "function" ||
            ((window as unknown as { __ogRouteTransitionLog?: unknown[] }).__ogRouteTransitionLog
              ?.length ?? 0) > 0,
        ),
      { timeout: ROUTE_TIMEOUT_MS },
    )
    .toBe(true);

const stepCalendar = async (page: Page, control: "Next" | "Previous" | "Today") => {
  await page.evaluate(installRouteTransitionRecorder);
  await clearRouteTransitionLog(page);
  const before = dateParamOf(page);
  await page.getByRole("button", { name: control, exact: control !== "Today" }).click();
  await expect.poll(() => dateParamOf(page), { timeout: ROUTE_TIMEOUT_MS }).not.toBe(before);
  await waitForRecordedTransition(page);
};

const settledTransitionOf = async (page: Page): Promise<RouteTransitionRecord> => {
  await expect
    .poll(
      async () => {
        const transition = await lastTransitionOf(page);
        return transition.newViewSeconds !== null && transition.mainAnimationName !== null;
      },
      { timeout: ROUTE_TIMEOUT_MS },
    )
    .toBe(true);
  return lastTransitionOf(page);
};

const expectViewBodyNewSeconds = async (page: Page, check: (seconds: number) => boolean) => {
  await expect
    .poll(
      async () => {
        const seconds = (await lastTransitionOf(page)).newViewSeconds;
        return seconds === null ? null : check(seconds);
      },
      { timeout: ROUTE_TIMEOUT_MS },
    )
    .toBe(true);
};

When("Anna switches the folder view to the grid", async ({ page }) => {
  await switchFolderView(page, "grid");
});

When("Anna switches the folder view to the list", async ({ page }) => {
  await switchFolderView(page, "list");
});

When("Anna opens the calendar week view on a desktop screen", async ({ page }) => {
  await openCalendarAt(page, DESKTOP_WIDTH, DESKTOP_HEIGHT, `/calendar/week?date=${MID_WEEK_DATE}`);
});

When("Anna opens the calendar day view on a phone screen", async ({ page }) => {
  await openCalendarAt(page, PHONE_WIDTH, PHONE_HEIGHT, `/calendar/day?date=${MID_WEEK_DATE}`);
});

When("Anna opens the calendar month view on a phone screen", async ({ page }) => {
  await openCalendarAt(page, PHONE_WIDTH, PHONE_HEIGHT, `/calendar/month?date=${MID_WEEK_DATE}`);
});

When("Anna moves the calendar to the next period", async ({ page }) => {
  await stepCalendar(page, "Next");
});

When("Anna moves the calendar to the previous period", async ({ page }) => {
  await stepCalendar(page, "Previous");
});

When("Anna chooses Today in the calendar", async ({ page }) => {
  await stepCalendar(page, "Today");
});

When("Anna chooses the next day in the week strip", async ({ page }) => {
  await page.evaluate(installRouteTransitionRecorder);
  await clearRouteTransitionLog(page);
  await page.getByTestId(`week-strip-${NEXT_DAY}`).click();
  await expect.poll(() => dateParamOf(page), { timeout: ROUTE_TIMEOUT_MS }).toBe(NEXT_DAY);
  await waitForRecordedTransition(page);
});

When("Anna chooses the current day in the week strip", async ({ page }) => {
  await page.evaluate(installRouteTransitionRecorder);
  await clearRouteTransitionLog(page);
  await page.getByTestId(`week-strip-${MID_WEEK_DATE}`).click();
});

When("Anna chooses a day cell in the month grid", async ({ page }) => {
  await page.evaluate(installRouteTransitionRecorder);
  await clearRouteTransitionLog(page);
  await page.getByTestId(`month-day-${PHONE_MONTH_CELL_DATE}`).click();
});

Then("the folder contents cross-fade", async ({ page }) => {
  const transition = await settledTransitionOf(page);
  expect(transition.motion, "the folder contents should cross-fade").toBe("view-fade");
  expect(transition.newViewSeconds, "the folder contents area should animate").toBeGreaterThan(0);
});

Then("the files page header does not animate", async ({ page }) => {
  const transition = await settledTransitionOf(page);
  expect(transition.mainAnimationName, "the page header should stay still").toBe("none");
});

Then("the calendar view body cross-fades", async ({ page }) => {
  const transition = await settledTransitionOf(page);
  expect(transition.motion, "the calendar view body should cross-fade").toBe("view-fade");
  expect(transition.newViewSeconds, "the view body should animate").toBeGreaterThan(0);
});

Then("the calendar header and view tabs do not animate", async ({ page }) => {
  const transition = await settledTransitionOf(page);
  expect(transition.mainAnimationName, "the calendar header should stay still").toBe("none");
});

Then("the calendar view body slides forward", async ({ page }) => {
  const transition = await lastTransitionOf(page);
  expect(transition.motion, "the view body should slide forward").toBe("date-next");
});

Then("the calendar view body slides back", async ({ page }) => {
  const transition = await lastTransitionOf(page);
  expect(transition.motion, "the view body should slide back").toBe("date-previous");
});

Then("the calendar view body does not animate", async ({ page }) => {
  await expect
    .poll(async () => (await readRouteTransitions(page)).length, { timeout: ROUTE_TIMEOUT_MS })
    .toBe(0);
});

Then("the calendar view body changes at once", async ({ page }) => {
  await expectViewBodyNewSeconds(page, (seconds) => seconds <= INSTANT_TRANSITION_SECONDS);
});

Then("the folder is shown as a grid", async ({ page }) => {
  await expect(filesViewGroupOf(page).getByTestId("segmented-option-grid")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

Then("the calendar date label shows the next period", async ({ page }) => {
  await expect.poll(() => dateParamOf(page), { timeout: ROUTE_TIMEOUT_MS }).toBe(NEXT_PERIOD_DATE);
});

Then(
  "the segmented control thumb is under the {string} option",
  async ({ page }, label: string) => {
    const option = calendarViewGroupOf(page).getByRole("button", { name: label, exact: true });
    const thumb = calendarViewGroupOf(page).getByTestId("segmented-thumb");
    await expect
      .poll(
        async () => {
          const optionBox = await option.boundingBox();
          const thumbBox = await thumb.boundingBox();
          if (optionBox === null || thumbBox === null) {
            return false;
          }
          const thumbCenter = thumbBox.x + thumbBox.width / 2;
          return thumbCenter >= optionBox.x && thumbCenter <= optionBox.x + optionBox.width;
        },
        { timeout: ROUTE_TIMEOUT_MS },
      )
      .toBe(true);
  },
);

Then("the {string} option is pressed", async ({ page }, label: string) => {
  await expect(
    calendarViewGroupOf(page).getByRole("button", { name: label, exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});
