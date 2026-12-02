// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Loading skeletons on the calendar screens";
const SCREEN_TAG = "@screen:";
const PHONE_VIEWPORT = { width: 375, height: 812 };
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };

const CALENDARS_PATH = "/calendar/calendars";
const VIEWS_ROUTE = "**/api/calendar/views/**";
const CALENDARS_ROUTE = /\/api\/calendars$/;
const EVENT_ROUTE = "**/api/events/*";
const GUESTS_ROUTE = "**/api/events/*/guests";
const MEMBERS_ROUTE = "**/api/families/*/members";

const SKELETON_TEST_IDS: Readonly<Record<string, string>> = {
  agenda: "calendar-agenda-skeleton",
  day: "calendar-day-skeleton",
  week: "calendar-week-skeleton",
  month: "calendar-month-skeleton",
};

const releasesOf = new WeakMap<Page, Map<string, () => void>>();
const heightsOf = new WeakMap<Page, number>();

const registryOf = (page: Page): Map<string, () => void> => {
  const existing = releasesOf.get(page);
  if (existing !== undefined) {
    return existing;
  }
  const created = new Map<string, () => void>();
  releasesOf.set(page, created);
  return created;
};

const holdGetUntilReleased = async (
  page: Page,
  key: string,
  pattern: string | RegExp,
): Promise<void> => {
  const released = new Promise<void>((resolve) => {
    registryOf(page).set(key, resolve);
  });
  await page.route(pattern, async (route) => {
    if (route.request().method() !== "GET") {
      await route.continue();
      return;
    }
    await released;
    await route.continue();
  });
};

const releaseHeld = (page: Page, key: string): void => {
  registryOf(page).get(key)?.();
};

const captureTaggedScreen = async (page: Page, tags: readonly string[]): Promise<void> => {
  const screenTag = tags.find((tag) => tag.startsWith(SCREEN_TAG));
  if (screenTag === undefined) {
    return;
  }
  await captureScreen(page, screenTag.slice(SCREEN_TAG.length), FEATURE);
};

const pathFor = (view: string, date: string): string => `/calendar/${view}?date=${date}`;

const openCalendarPath = async (
  page: Page,
  path: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${path}`);
};

const skeletonOf = (page: Page, testId: string) => page.getByTestId(testId);

Given("the calendar views load slowly", async ({ page }) => {
  await holdGetUntilReleased(page, "views", VIEWS_ROUTE);
});

Given("the calendar list loads slowly", async ({ page }) => {
  await holdGetUntilReleased(page, "calendars", CALENDARS_ROUTE);
});

Given("the event details load slowly", async ({ page }) => {
  await holdGetUntilReleased(page, "event", EVENT_ROUTE);
});

Given("the event guests load slowly", async ({ page }) => {
  await holdGetUntilReleased(page, "guests", GUESTS_ROUTE);
});

Given("the guest candidates load slowly", async ({ page }) => {
  await holdGetUntilReleased(page, "candidates", MEMBERS_ROUTE);
});

const viewportOf = (width: string) => (width === "phone" ? PHONE_VIEWPORT : DESKTOP_VIEWPORT);

When(
  "I open the {word} view for {word} on a {word}",
  async ({ page }, view: string, date: string, width: string) => {
    await openCalendarPath(page, pathFor(view, date), viewportOf(width));
  },
);

When("I open the calendars list on a phone", async ({ page }) => {
  await openCalendarPath(page, CALENDARS_PATH, PHONE_VIEWPORT);
});

When("I choose the next period in the date navigator", async ({ page }) => {
  await page.getByRole("button", { name: "Next", exact: true }).click();
});

When("I choose New Event", async ({ page }) => {
  await page.getByRole("button", { name: "New Event", exact: true }).click();
});

Then("I see the new event modal on a phone", async ({ page }) => {
  const modal = page.getByTestId("new-event-modal");
  await expect(modal).toBeVisible();
  await expect
    .poll(async () => (await modal.boundingBox())?.width ?? 0)
    .toBeGreaterThanOrEqual(PHONE_VIEWPORT.width - 1);
  expect(await page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")).toBe(
    true,
  );
});

When("I record the height of the calendar area", async ({ page }) => {
  const box = await skeletonOf(page, "calendar-week-skeleton").boundingBox();
  expect(box, "the week skeleton must be laid out before the events arrive").not.toBeNull();
  heightsOf.set(page, box?.height ?? 0);
});

When("the calendar views finish loading", async ({ page }) => {
  releaseHeld(page, "views");
});

When("the calendar list finishes loading", async ({ page }) => {
  releaseHeld(page, "calendars");
});

When("the event details finish loading", async ({ page }) => {
  releaseHeld(page, "event");
});

When("the event guests finish loading", async ({ page }) => {
  releaseHeld(page, "guests");
});

When("the guest candidates finish loading", async ({ page }) => {
  releaseHeld(page, "candidates");
});

Then("the {word} view shows a loading skeleton", async ({ page, $tags }, view: string) => {
  const testId = SKELETON_TEST_IDS[view] ?? "";
  await expect(skeletonOf(page, testId)).toBeVisible();
  await expect(skeletonOf(page, testId)).toHaveAttribute("aria-busy", "true");
  await captureTaggedScreen(page, $tags);
});

Then("the calendars list shows a loading skeleton", async ({ page, $tags }) => {
  await expect(skeletonOf(page, "calendars-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the event details show a loading skeleton", async ({ page, $tags }) => {
  await expect(skeletonOf(page, "event-details-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the event details page shows a loading skeleton", async ({ page, $tags }) => {
  await expect(
    page.getByTestId("event-details-page").getByTestId("event-details-skeleton"),
  ).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("I do not see the event details", async ({ page }) => {
  await expect(page.getByTestId("event-details-modal")).toBeHidden();
});

Then("the guests section shows a loading skeleton", async ({ page, $tags }) => {
  await expect(skeletonOf(page, "guests-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the guests section has no loading skeleton", async ({ page }) => {
  await expect(skeletonOf(page, "guests-skeleton")).toHaveCount(0);
});

Then("the guest field shows a loading skeleton for the candidates", async ({ page, $tags }) => {
  await expect(skeletonOf(page, "guest-candidates-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the guest field offers the candidates", async ({ page }) => {
  await expect(page.getByTestId("guest-field-add")).toBeVisible();
});

Then("I see the New calendar action", async ({ page }) => {
  await expect(page.getByRole("button", { name: "New calendar", exact: true })).toBeVisible();
});

Then("the calendar area keeps the recorded height", async ({ page }) => {
  const grid = page.getByTestId("week-grid");
  await expect(grid).toBeVisible();
  const box = await grid.boundingBox();
  expect(box, "the week grid must be laid out once the events arrive").not.toBeNull();
  expect(Math.abs((box?.height ?? 0) - (heightsOf.get(page) ?? 0))).toBeLessThanOrEqual(2);
});
