// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { createAllDayEvent, createTimedEvent } from "../support/factories/calendar-events.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { memberSessionOf } from "../support/family-sessions.js";
import { webBaseUrl } from "../support/stack.js";
import { captureScreen } from "../support/screenshots.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_HEIGHT = 900;
const MONTH_PREFIX = "2026-11-";
const MAX_TAB_PRESSES = 300;
const FEATURE_SCREENS = "desktop-calendar-month-view";

const pad = (value: number): string => String(value).padStart(2, "0");

const localIsoDay = (offsetDays: number): string => {
  const day = new Date();
  day.setDate(day.getDate() + offsetDays);
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
};

const dayOffsetOf = (phrase: string): number => (phrase.includes("day before") ? -1 : 0);

const boxOf = async (
  locator: Locator,
): Promise<{ x: number; y: number; width: number; height: number }> => {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error("The element has no bounding box; it is not rendered.");
  }
  return box;
};

const EDGE_TOLERANCE_PX = 0.5;

const expectInside = (
  inner: { x: number; y: number; width: number; height: number },
  outer: { x: number; y: number; width: number; height: number },
): void => {
  expect(inner.x).toBeGreaterThanOrEqual(outer.x - EDGE_TOLERANCE_PX);
  expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width + EDGE_TOLERANCE_PX);
  expect(inner.y).toBeGreaterThanOrEqual(outer.y - EDGE_TOLERANCE_PX);
  expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height + EDGE_TOLERANCE_PX);
};

const todayMarkerOf = (page: Page, date: string): Locator =>
  dayCell(page, date).locator('[aria-current="date"]');

const eventChipOn = (page: Page, date: string, title: string): Locator =>
  dayCell(page, date).locator('[role="img"]').filter({ hasText: title });

const eventDotOn = (page: Page, date: string): Locator =>
  dayCell(page, date).locator('span[aria-hidden="true"]:empty');

const calendarIdOf = (world: ScenarioWorld, name: string): string => {
  const id = world.calendarIds?.[name];
  if (id === undefined) {
    throw new Error(`The calendar "${name}" was not set up in this scenario.`);
  }
  return id;
};

const desktopGrid = (page: Page): Locator =>
  page.getByRole("region", { name: "Month days, desktop", exact: true });

const dayCell = (page: Page, date: string): Locator =>
  page.getByTestId(`month-desktop-cell-${date}`);

const chipTitled = (page: Page, title: string): Locator =>
  page
    .locator('[data-testid^="month-event-chip-"]')
    .filter({ has: page.getByText(title, { exact: true }) });

const openMonthAt = async (
  page: Page,
  date: string,
  width: number,
  colorScheme?: "light" | "dark",
): Promise<void> => {
  await page.setViewportSize({ width, height: DESKTOP_HEIGHT });
  if (colorScheme !== undefined) {
    await page.emulateMedia({ colorScheme });
  }
  await page.goto(`${webBaseUrl()}/calendar/month?date=${date}`);
};

const tabUntilFocused = async (page: Page, target: Locator, description: string): Promise<void> => {
  for (let press = 0; press < MAX_TAB_PRESSES; press += 1) {
    await page.keyboard.press("Tab");
    const focused = await target.evaluate(
      (element) => element === element.ownerDocument.activeElement,
    );
    if (focused) {
      return;
    }
  }
  throw new Error(`Tab did not reach ${description} within ${MAX_TAB_PRESSES} presses.`);
};

Given(
  /^the event "([^"]+)" is in "([^"]+)" from (\d{4}-\d{2}-\d{2}) all day to (\d{4}-\d{2}-\d{2}) all day in UTC$/,
  async ({ world }, title: string, calendarName: string, startDate: string, endDate: string) => {
    const response = await createAllDayEvent(
      world.api,
      memberSessionOf(world),
      calendarIdOf(world, calendarName),
      { title, startDate, endDate },
    );
    expect(response.status(), `could not create the event "${title}"`).toBe(201);
  },
);

Given(
  /^the event "([^"]+)" is in "([^"]+)" (on the day before today|today)$/,
  async ({ world }, title: string, calendarName: string, when: string) => {
    const date = localIsoDay(dayOffsetOf(when));
    const response = await createTimedEvent(
      world.api,
      memberSessionOf(world),
      calendarIdOf(world, calendarName),
      { title, startsAt: `${date}T09:00:00Z`, endsAt: `${date}T09:30:00Z` },
    );
    expect(response.status(), `could not create the event "${title}"`).toBe(201);
  },
);

Given(
  /^the events (.+) are in "([^"]+)" on (\d{4}-\d{2}-\d{2})$/,
  async ({ world }, titleList: string, calendarName: string, date: string) => {
    const titles = [...titleList.matchAll(/"([^"]+)"/g)].map((match) => match[1] ?? "");
    for (const [index, title] of titles.entries()) {
      const hour = String(9 + index).padStart(2, "0");
      const response = await createTimedEvent(
        world.api,
        memberSessionOf(world),
        calendarIdOf(world, calendarName),
        { title, startsAt: `${date}T${hour}:00:00Z`, endsAt: `${date}T${hour}:30:00Z` },
      );
      expect(response.status(), `could not create the event "${title}"`).toBe(201);
    }
  },
);

When(
  /^I open the month view for (\d{4}-\d{2}-\d{2}) at a (?:desktop )?width of (\d+) pixels$/,
  async ({ page }, date: string, width: string) => {
    await openMonthAt(page, date, Number(width));
  },
);

When(
  /^I open the month view for (\d{4}-\d{2}-\d{2}) at a desktop width of (\d+) pixels in the (light|dark) theme$/,
  async ({ page }, date: string, width: string, theme: "light" | "dark") => {
    await openMonthAt(page, date, Number(width), theme);
  },
);

When(
  /^I open the month view for today at a (?:desktop )?width of (\d+) pixels$/,
  async ({ page }, width: string) => {
    await openMonthAt(page, localIsoDay(0), Number(width));
  },
);

Then("the today marker on today is inside its day cell", async ({ page }) => {
  const today = localIsoDay(0);
  await expect(todayMarkerOf(page, today)).toBeVisible();
  expectInside(await boxOf(todayMarkerOf(page, today)), await boxOf(dayCell(page, today)));
});

Then("the day cell of today is as wide as the day cell of the next day", async ({ page }) => {
  const width = async (date: string): Promise<number> => (await boxOf(dayCell(page, date))).width;
  expect(await width(localIsoDay(0))).toBeCloseTo(await width(localIsoDay(1)), 0);
});

Then(
  /^the event "([^"]+)" is inside its day cell on (the day before today|today)$/,
  async ({ page }, title: string, when: string) => {
    const date = localIsoDay(dayOffsetOf(when));
    await expect(eventChipOn(page, date, title)).toBeVisible();
    expectInside(await boxOf(eventChipOn(page, date, title)), await boxOf(dayCell(page, date)));
  },
);

Then(
  "the event dot on today is inside its day cell and level with the day number",
  async ({ page }) => {
    const today = localIsoDay(0);
    const dot = await boxOf(eventDotOn(page, today));
    const number = await boxOf(todayMarkerOf(page, today));
    expectInside(dot, await boxOf(dayCell(page, today)));
    expect(dot.y + dot.height / 2).toBeCloseTo(number.y + number.height / 2, 0);
  },
);

When("I move the focus with the Tab key to the day {word}", async ({ page }, date: string) => {
  const day = page.getByTestId(`month-desktop-day-${date}`);
  await tabUntilFocused(page, day, `the day ${date}`);
  await captureScreen(page, "keyboard focus on a day", FEATURE_SCREENS);
  await day.focus();
});

When("I press Enter", async ({ page }) => {
  await page.keyboard.press("Enter");
});

When("I choose {string} on {word}", async ({ page }, text: string, date: string) => {
  await dayCell(page, date).getByRole("button", { name: text, exact: true }).click();
});

Then("I see the days of November 2026 in the month grid", async ({ page }) => {
  await expect(desktopGrid(page)).toBeVisible();
  await expect(page.locator(`[data-testid^="month-desktop-day-${MONTH_PREFIX}"]`)).toHaveCount(30);
});

Then(
  /^I see the event "([^"]+)" on (\d{4}-\d{2}-\d{2})(?: in the month grid)?$/,
  async ({ page }, title: string, date: string) => {
    await expect(dayCell(page, date).getByText(title, { exact: true })).toBeVisible();
  },
);

Then("I do not see the event {string} on {word}", async ({ page }, title: string, date: string) => {
  await expect(dayCell(page, date).getByText(title, { exact: true })).toHaveCount(0);
});

Then("I see the text {string} on {word}", async ({ page }, text: string, date: string) => {
  await expect(dayCell(page, date).getByRole("button", { name: text, exact: true })).toBeVisible();
  await captureScreen(page, `${text} visible on ${date}`, FEATURE_SCREENS);
});

Then("I see the day view for {word}", async ({ page }, date: string) => {
  await expect.poll(() => new URL(page.url()).pathname).toBe("/calendar/day");
  expect(new URL(page.url()).searchParams.get("date")).toBe(date);
});

Then(
  "the event {string} in the month grid is named {string}",
  async ({ page }, title: string, name: string) => {
    await expect(chipTitled(page, title)).toHaveCount(1);
    await expect(page.getByRole("img", { name, exact: true })).toBeVisible();
  },
);

Then("I see the desktop month grid", async ({ page }) => {
  await expect(desktopGrid(page)).toBeVisible();
  await captureScreen(page, "desktop month grid shown", FEATURE_SCREENS);
});

Then("I see the mobile month grid", async ({ page }) => {
  await expect(page.getByRole("group", { name: "Month days", exact: true })).toBeVisible();
});

Then("the page does not scroll horizontally", async ({ page }) => {
  await expect(desktopGrid(page)).toBeVisible();
  const overflows = await page.evaluate(
    "document.documentElement.scrollWidth > document.documentElement.clientWidth",
  );
  expect(overflows).toBe(false);
});
