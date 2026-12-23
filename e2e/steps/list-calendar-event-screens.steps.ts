// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { listCalendars } from "../support/factories/calendar.js";
import type { StoredList } from "../support/factories/types.js";
import { bearer } from "../support/family-sessions.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const PHONE_VIEWPORT = { width: 375, height: 812 };
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const ALL_VIEW = "all";
const SHARED_VIEW_PREFIX = "shared-";
const ANNA = "Anna";
const EVENT_START = "2026-12-20T09:00:00Z";
const EVENT_END = "2026-12-20T10:00:00Z";
const LOAD_TIMEOUT_MS = 20_000;

const storedListNamed = (world: ScenarioWorld, title: string): StoredList => {
  const list = world.lists?.lists[title];
  if (list === undefined) {
    throw new Error(`The list ${title} was not set up in this scenario.`);
  }
  return list;
};

const defaultCalendarOfAnna = async (world: ScenarioWorld) => {
  const calendars = await listCalendars(world.api, await ownSessionOf(world));
  const calendar = calendars.find((candidate) => candidate.isDefault);
  if (calendar === undefined) {
    throw new Error("Anna has no default calendar.");
  }
  return calendar;
};

const openDetail = async (
  page: Page,
  path: string,
  viewport: { width: number; height: number },
  testId: string,
): Promise<void> => {
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${path}`);
  await expect(page.getByTestId(testId)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
};

const openOnDesktop = async (page: Page, world: ScenarioWorld, title: string): Promise<void> => {
  const list = storedListNamed(world, title);
  await openDetail(
    page,
    `/lists/${ALL_VIEW}/${encodeURIComponent(list.id)}`,
    DESKTOP_VIEWPORT,
    "list-detail-header",
  );
};

const eventCardOf = (page: Page) => page.getByTestId("list-event-section");

const linkedEventRow = (page: Page, title: string) =>
  eventCardOf(page).getByRole("button", { name: `${title}, Event`, exact: true });

const eventModalOf = (page: Page) => page.getByTestId("new-event-modal");

const createFromList = async (page: Page, title: string, submitLabel: string): Promise<void> => {
  await page.getByTestId("list-create-event").click();
  const modal = eventModalOf(page);
  await modal.getByLabel("Title").fill(title);
  await modal.getByRole("button", { name: submitLabel, exact: true }).click();
  await expect(modal).toBeHidden({ timeout: LOAD_TIMEOUT_MS });
};

Given(
  /^Anna has created the event "([^"]*)" from the list "([^"]*)"$/,
  async ({ world }, eventTitle: string, listTitle: string) => {
    const list = storedListNamed(world, listTitle);
    const calendar = await defaultCalendarOfAnna(world);
    const response = await world.api.post(`/api/lists/${list.id}/calendar-event`, {
      headers: bearer(await sessionOf(world, ANNA)),
      data: {
        calendarId: calendar.id,
        title: eventTitle,
        isAllDay: false,
        startsAt: EVENT_START,
        endsAt: EVENT_END,
      },
      failOnStatusCode: false,
    });
    expect(response.status(), `could not create the event ${eventTitle}`).toBe(201);
  },
);

When(/^Anna opens the list "([^"]*)" on a desktop$/, async ({ page, world }, title: string) => {
  await openOnDesktop(page, world, title);
});

When(
  /^Anna opens the list "([^"]*)" in the (light|dark) theme$/,
  async ({ page, world }, title: string, scheme: string) => {
    await page.emulateMedia({ colorScheme: scheme === "light" ? "light" : "dark" });
    await openOnDesktop(page, world, title);
    await expect(eventCardOf(page).getByTestId("entity-link-list")).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

When(/^Ben opens the list "([^"]*)" on a desktop$/, async ({ page, world }, title: string) => {
  const list = storedListNamed(world, title);
  const owner = await sessionOf(world, ANNA);
  await openDetail(
    page,
    `/lists/${SHARED_VIEW_PREFIX}${owner.userId}/${list.id}`,
    DESKTOP_VIEWPORT,
    "list-detail-header",
  );
});

When("Anna starts creating a calendar event from the list", async ({ page }) => {
  await page.getByTestId("list-create-event").click();
  await expect(eventModalOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

When(/^Anna creates the event "([^"]*)" from the list$/, async ({ page }, title: string) => {
  await createFromList(page, title, "Create Event");
});

When(
  /^Anna creates the event "([^"]*)" from the list on a phone$/,
  async ({ page }, title: string) => {
    await page.setViewportSize(PHONE_VIEWPORT);
    await createFromList(page, title, "Add");
  },
);

When(/^Anna opens the event "([^"]*)" from the list$/, async ({ page }, title: string) => {
  await linkedEventRow(page, title).click();
});

When(/^Anna opens the list "([^"]*)" from the event details$/, async ({ page }, title: string) => {
  await page
    .getByTestId("event-links-section")
    .getByRole("button", { name: `${title}, List`, exact: true })
    .click();
});

Then("the list offers to create a calendar event", async ({ page }) => {
  await expect(page.getByTestId("list-create-event")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then("the list offers no calendar event", async ({ page }) => {
  await expect(page.getByTestId("list-detail-body").getByRole("checkbox").first()).toBeVisible({
    timeout: LOAD_TIMEOUT_MS,
  });
  await expect(page.getByTestId("list-create-event")).toHaveCount(0);
  await expect(eventCardOf(page)).toHaveCount(0);
});

Then("the event form has the title {string}", async ({ page }, title: string) => {
  await expect(eventModalOf(page).getByLabel("Title")).toHaveValue(title);
});

Then("the event form has Anna's default calendar chosen", async ({ page, world }) => {
  const calendar = await defaultCalendarOfAnna(world);
  await expect(eventModalOf(page).getByLabel("Calendar")).toHaveValue(calendar.id);
});

Then(/^the list shows the linked event "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(linkedEventRow(page, title)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then(/^the list offers no way to remove the event "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(linkedEventRow(page, title)).toBeVisible();
  await expect(eventCardOf(page).getByTestId("entity-link-menu-trigger")).toHaveCount(0);
});

Then(/^the calendar event "([^"]*)" is open$/, async ({ page }, title: string) => {
  await expect(page.getByTestId("event-details-modal")).toContainText(title, {
    timeout: LOAD_TIMEOUT_MS,
  });
});

Then(/^the event details show the linked list "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(
    page
      .getByTestId("event-links-section")
      .getByRole("button", { name: `${title}, List`, exact: true }),
  ).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then(/^the list "([^"]*)" is shown$/, async ({ page }, title: string) => {
  await expect(page.getByTestId("list-detail-header")).toContainText(title, {
    timeout: LOAD_TIMEOUT_MS,
  });
});
