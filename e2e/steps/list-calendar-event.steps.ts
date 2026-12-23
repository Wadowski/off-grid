// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { createListEvent } from "../support/create-list-event.js";
import { eventually } from "../support/eventually.js";
import { eventsState, sessionOf } from "../support/factories/calendar-events.js";
import type { CalendarRecord } from "../support/factories/calendar-events.js";
import { bearer } from "../support/family-sessions.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import {
  familyCalendarOf,
  familyHeader,
  linkScenario,
  recordResponse,
} from "../support/link-scenario.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";
import { storedListNamed } from "../support/stored-list-named.js";

const { Given, When, Then } = createBdd(test);

const settle = { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS };

const personalCalendarNamed = (world: ScenarioWorld, name: string): CalendarRecord => {
  const calendar = eventsState(world).calendars.find((record) => record.name === name);
  if (calendar === undefined) {
    throw new Error(`The calendar ${name} was not set up in this scenario.`);
  }
  return calendar;
};

const createEventFromList = async (
  world: ScenarioWorld,
  who: string,
  eventTitle: string,
  listTitle: string,
  calendar: CalendarRecord,
  family: string | undefined,
): Promise<void> => {
  const list = storedListNamed(world, listTitle);
  const session = await sessionOf(world, who);
  const response = await createListEvent(
    world.api,
    session,
    list.id,
    { calendarId: calendar.id, title: eventTitle },
    familyHeader(world, who, family),
  );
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

const createFamilyEventFromList = async (
  world: ScenarioWorld,
  who: string,
  eventTitle: string,
  listTitle: string,
  family: string,
): Promise<void> => {
  const calendar = await familyCalendarOf(world, family);
  await eventually(async () => {
    await createEventFromList(world, who, eventTitle, listTitle, calendar, family);
    expect(world.response?.status, `${who} is not yet known to the family`).not.toBe(404);
  }, settle);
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
    await createFamilyEventFromList(world, who, eventTitle, listTitle, family);
    expect(
      world.response?.status,
      `creating the event ${eventTitle} failed: ${JSON.stringify(world.response?.body ?? null)}`,
    ).toBe(201);
  },
);

When(
  /^(\w+) creates a calendar event "([^"]*)" from the list "([^"]*)" in the family calendar of "([^"]*)"$/,
  async ({ world }, who: string, eventTitle: string, listTitle: string, family: string) => {
    await createFamilyEventFromList(world, who, eventTitle, listTitle, family);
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
  const list = storedListNamed(world, listTitle);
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
