// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { listEventsOf, sessionOf } from "../support/factories/calendar-events.js";
import { listCalendars, type Calendar } from "../support/factories/calendar.js";
import { createListEvent } from "../support/create-list-event.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import { storedListNamed } from "../support/stored-list-named.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const ALL_VIEW = "all";
const SHARED_VIEW_PREFIX = "shared-";
const ANNA = "Anna";
const LOAD_TIMEOUT_MS = 20_000;
const LIST_EVENT_ROUTE = /\/api\/lists\/[^/]+\/calendar-event$/;

const calendarsOfAnna = async (world: ScenarioWorld): Promise<Calendar[]> =>
  listCalendars(world.api, await sessionOf(world, ANNA));

const defaultCalendarIn = async (
  world: ScenarioWorld,
  familyId: string | null,
): Promise<Calendar> => {
  let found: Calendar | undefined;
  await expect
    .poll(
      async () => {
        found = (await calendarsOfAnna(world)).find(
          (calendar) => calendar.familyId === familyId && calendar.isDefault,
        );
        return found !== undefined;
      },
      { message: "The default calendar was not created in time", timeout: LOAD_TIMEOUT_MS },
    )
    .toBe(true);
  return found as Calendar;
};

const familyIdOfList = (world: ScenarioWorld, title: string): string => {
  const { familyId } = storedListNamed(world, title);
  if (familyId === null) {
    throw new Error(`The list ${title} is not a family list.`);
  }
  return familyId;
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

const titleFieldOf = (page: Page) => eventModalOf(page).getByLabel("Title", { exact: true });

const calendarFieldOf = (page: Page) => eventModalOf(page).getByLabel("Calendar", { exact: true });

const createFromList = async (page: Page, title: string, submitLabel: string): Promise<void> => {
  await page.getByTestId("list-create-event").click();
  const modal = eventModalOf(page);
  await modal.getByLabel("Title", { exact: true }).fill(title);
  await modal.getByRole("button", { name: submitLabel, exact: true }).click();
  await expect(modal).toBeHidden({ timeout: LOAD_TIMEOUT_MS });
};

Given(
  /^Anna has created the event "([^"]*)" from the list "([^"]*)"$/,
  async ({ world }, eventTitle: string, listTitle: string) => {
    const list = storedListNamed(world, listTitle);
    const calendar = await defaultCalendarIn(world, null);
    const response = await createListEvent(world.api, await sessionOf(world, ANNA), list.id, {
      calendarId: calendar.id,
      title: eventTitle,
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

Given(/^the family calendar for the list "([^"]*)" is ready$/, async ({ world }, title: string) => {
  await defaultCalendarIn(world, familyIdOfList(world, title));
});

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
  const detail = page.getByTestId("list-detail-body").or(page.getByTestId("lists-mobile-detail"));
  await expect(detail.getByRole("checkbox").first()).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await expect(page.getByTestId("list-create-event")).toHaveCount(0);
  await expect(eventCardOf(page)).toHaveCount(0);
});

Then("the event form has the title {string}", async ({ page }, title: string) => {
  await expect(titleFieldOf(page)).toHaveValue(title);
});

Then("the event form has Anna's default calendar chosen", async ({ page, world }) => {
  const calendar = await defaultCalendarIn(world, null);
  await expect(calendarFieldOf(page)).toHaveValue(calendar.id);
});

Then(/^the list shows the linked event "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(linkedEventRow(page, title)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then(
  /^the event card offers no way to remove the event "([^"]*)"$/,
  async ({ page }, title: string) => {
    await expect(linkedEventRow(page, title)).toBeVisible();
    await expect(eventCardOf(page).getByTestId("entity-link-menu-trigger")).toHaveCount(0);
  },
);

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

When("Anna cancels the event form", async ({ page }) => {
  await eventModalOf(page).getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(eventModalOf(page)).toBeHidden();
});

Given("saving an event from a list fails", async ({ page }) => {
  await page.route(LIST_EVENT_ROUTE, (route) =>
    route.fulfill({ status: 503, contentType: "application/json", body: "{}" }),
  );
});

When(/^Anna tries to save the event "([^"]*)"$/, async ({ page }, title: string) => {
  await titleFieldOf(page).fill(title);
  await eventModalOf(page).getByRole("button", { name: "Create Event", exact: true }).click();
});

Then(
  /^the event form keeps the title "([^"]*)" and says it could not save$/,
  async ({ page }, title: string) => {
    await expect(eventModalOf(page).getByRole("alert")).toHaveText(
      "We could not save this event. Try again.",
      { timeout: LOAD_TIMEOUT_MS },
    );
    await expect(titleFieldOf(page)).toHaveValue(title);
  },
);

Then("the list shows no linked event", async ({ page }) => {
  await expect(page.getByTestId("list-create-event")).toBeVisible();
  await expect(eventCardOf(page).getByTestId("entity-link-list")).toHaveCount(0);
});

Then(/^Anna has no calendar event "([^"]*)"$/, async ({ world }, title: string) => {
  const session = await sessionOf(world, ANNA);
  for (const calendar of await calendarsOfAnna(world)) {
    const response = await listEventsOf(world.api, session, calendar.id);
    expect(response.status(), "Anna cannot list one of her calendars").toBe(200);
    const body = (await response.json()) as { events: { title: string }[] };
    expect(body.events.map((event) => event.title)).not.toContain(title);
  }
});

Then(
  /^the event form has the family's default calendar chosen for the list "([^"]*)"$/,
  async ({ page, world }, title: string) => {
    const calendar = await defaultCalendarIn(world, familyIdOfList(world, title));
    await expect(calendarFieldOf(page)).toHaveValue(calendar.id);
  },
);

Then("the event form offers no personal calendar", async ({ page, world }) => {
  await defaultCalendarIn(world, null);
  const personal = (await calendarsOfAnna(world)).filter((calendar) => calendar.familyId === null);
  for (const calendar of personal) {
    await expect(calendarFieldOf(page).locator(`option[value="${calendar.id}"]`)).toHaveCount(0);
  }
});
