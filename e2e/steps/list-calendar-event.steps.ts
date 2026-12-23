// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { calendarListSchema } from "@offgrid/contracts";
import { eventually } from "../support/eventually.js";
import { eventsState, sessionOf } from "../support/factories/calendar-events.js";
import type { CalendarRecord } from "../support/factories/calendar-events.js";
import type { ListsWorld, StoredList } from "../support/factories/types.js";
import { bearer } from "../support/family-sessions.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import {
  familyCalendarOf,
  familyHeader,
  linkScenario,
  recordResponse,
} from "../support/link-scenario.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";

const { Given, When, Then } = createBdd(test);

const settle = { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS };

const EVENT_START = "2026-12-20T09:00:00Z";
const EVENT_END = "2026-12-20T10:00:00Z";

const storedListOf = (world: ScenarioWorld, title: string): StoredList => {
  const lists: ListsWorld | undefined = world.lists;
  const list = lists?.lists[title];
  if (list === undefined) {
    throw new Error(`The list ${title} was not set up in this scenario.`);
  }
  return list;
};

const personalCalendarNamed = (world: ScenarioWorld, name: string): CalendarRecord => {
  const calendar = eventsState(world).calendars.find((record) => record.name === name);
  if (calendar === undefined) {
    throw new Error(`The calendar ${name} was not set up in this scenario.`);
  }
  return calendar;
};

const waitUntilListAndCalendarReadable = (
  world: ScenarioWorld,
  who: string,
  listTitle: string,
  calendar: CalendarRecord,
  family: string,
): Promise<void> =>
  eventually(async () => {
    const session = await sessionOf(world, who);
    const list = await world.api.get(`/api/lists/${storedListOf(world, listTitle).id}`, {
      headers: { ...bearer(session), ...familyHeader(world, who, family) },
      failOnStatusCode: false,
    });
    expect(list.status(), `${who} cannot read the list ${listTitle} yet`).toBe(200);
    const listedCalendars = await world.api.get("/api/calendars", {
      headers: bearer(session),
      failOnStatusCode: false,
    });
    expect(listedCalendars.status()).toBe(200);
    const { calendars } = calendarListSchema.parse(await listedCalendars.json());
    expect(
      calendars.map((listed) => listed.id),
      `${who} does not see the calendar ${calendar.name} yet`,
    ).toContain(calendar.id);
  }, settle);

const createEventFromList = async (
  world: ScenarioWorld,
  who: string,
  eventTitle: string,
  listTitle: string,
  calendar: CalendarRecord,
  family: string | undefined,
): Promise<void> => {
  const list = storedListOf(world, listTitle);
  const session = await sessionOf(world, who);
  const response = await world.api.post(`/api/lists/${list.id}/calendar-event`, {
    headers: { ...bearer(session), ...familyHeader(world, who, family) },
    data: {
      calendarId: calendar.id,
      title: eventTitle,
      isAllDay: false,
      startsAt: EVENT_START,
      endsAt: EVENT_END,
    },
    failOnStatusCode: false,
  });
  await recordResponse(world, response);
  if (response.status() !== 201) {
    return;
  }
  const body = (await response.json()) as { event: { id: string }; link: { id: string } };
  eventsState(world).events.push({ id: body.event.id, title: eventTitle, creator: who });
  linkScenario(world).links.push({
    id: body.link.id,
    sourceId: list.id,
    targetId: body.event.id,
    hasFile: false,
    familyName: family,
  });
  if (family !== undefined) {
    linkScenario(world).familyOfEntity.set(body.event.id, family);
  }
};

const eventIdTitled = (world: ScenarioWorld, title: string): string => {
  const event = eventsState(world)
    .events.filter((record) => record.title === title)
    .at(-1);
  if (event === undefined) {
    throw new Error(`The event ${title} was not created in this scenario.`);
  }
  return event.id;
};

Given(
  /^(\w+) has created a calendar event "([^"]*)" from the list "([^"]*)" in the family calendar of "([^"]*)"$/,
  async ({ world }, who: string, eventTitle: string, listTitle: string, family: string) => {
    const calendar = await familyCalendarOf(world, family);
    await waitUntilListAndCalendarReadable(world, who, listTitle, calendar, family);
    await createEventFromList(world, who, eventTitle, listTitle, calendar, family);
    expect(
      world.response?.status,
      `creating the event ${eventTitle} failed: ${JSON.stringify(world.response?.body ?? null)}`,
    ).toBe(201);
  },
);

When(
  /^(\w+) creates a calendar event "([^"]*)" from the list "([^"]*)" in the family calendar of "([^"]*)"$/,
  async ({ world }, who: string, eventTitle: string, listTitle: string, family: string) => {
    const calendar = await familyCalendarOf(world, family);
    await waitUntilListAndCalendarReadable(world, who, listTitle, calendar, family);
    await createEventFromList(world, who, eventTitle, listTitle, calendar, family);
    expect(world.response?.status, `${who} could not create the event ${eventTitle}`).toBe(201);
  },
);

When(
  /^(\w+) tries to create a calendar event "([^"]*)" from the list "([^"]*)" in the personal calendar named "([^"]*)"$/,
  async ({ world }, who: string, eventTitle: string, listTitle: string, calendarName: string) => {
    const calendar = personalCalendarNamed(world, calendarName);
    await createEventFromList(world, who, eventTitle, listTitle, calendar, undefined);
  },
);

Then(
  /^the event "([^"]*)" is in the family calendar of "([^"]*)"$/,
  async ({ world }, eventTitle: string, family: string) => {
    const calendar = await familyCalendarOf(world, family);
    const eventId = eventIdTitled(world, eventTitle);
    await eventually(async () => {
      const response = await world.api.get(`/api/events/${eventId}`, {
        headers: bearer(await sessionOf(world, "Anna")),
        failOnStatusCode: false,
      });
      expect(response.status()).toBe(200);
      expect(((await response.json()) as { calendarId: string }).calendarId).toBe(calendar.id);
    }, settle);
  },
);

Then(/^the event "([^"]*)" still exists$/, async ({ world }, eventTitle: string) => {
  const eventId = eventIdTitled(world, eventTitle);
  await eventually(async () => {
    const response = await world.api.get(`/api/events/${eventId}`, {
      headers: bearer(await sessionOf(world, "Anna")),
      failOnStatusCode: false,
    });
    expect(response.status()).toBe(200);
  }, settle);
});

Then(/^the list "([^"]*)" still exists$/, async ({ world }, listTitle: string) => {
  const list = storedListOf(world, listTitle);
  await eventually(async () => {
    const response = await world.api.get(`/api/lists/${list.id}`, {
      headers: bearer(await sessionOf(world, "Anna")),
      failOnStatusCode: false,
    });
    expect(response.status()).toBe(200);
  }, settle);
});

Then(/^\w+ is told the calendar was not found$/, ({ world }) => {
  expect(world.response?.status).toBe(404);
});
