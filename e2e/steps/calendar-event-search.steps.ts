// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createBdd } from "playwright-bdd";
import { bearer } from "../support/family-sessions.js";
import { sessionOf } from "../support/factories/calendar-events.js";
import { expect, test, type ScenarioWorld } from "../support/fixtures.js";

const { When, Then } = createBdd(test);

const searchTitles = new WeakMap<ScenarioWorld, string[]>();

const searchEvents = async (
  world: ScenarioWorld,
  who: string,
  query: string,
  from: string,
  searchOrder: boolean,
): Promise<string[]> => {
  const session = await sessionOf(world, who);
  const parameters = new URLSearchParams({ from });
  if (query !== "") {
    parameters.set("query", query);
  }
  if (searchOrder) {
    parameters.set("order", "search");
  }
  const response = await world.api.get(`/api/calendar/events?${parameters.toString()}`, {
    headers: bearer(session),
    failOnStatusCode: false,
  });
  expect(response.status(), "the events could not be searched").toBe(200);
  const diagnosticBody = (await response.clone().json()) as { events: { title: string; startsAt?: string; endsAt?: string }[] };
  console.log(`DIAG ${who} ${parameters.toString()} ${JSON.stringify(diagnosticBody.events)}`);
  return ((await response.json()) as { events: { title: string }[] }).events.map(
    (event) => event.title,
  );
};

When(
  /^(\w+) searches (?:her|his) events for "([^"]*)" starting on (\d{4}-\d{2}-\d{2})( in search order)?$/,
  async ({ world }, who: string, query: string, from: string, searchOrder: string | undefined) => {
    searchTitles.set(world, await searchEvents(world, who, query, from, searchOrder !== undefined));
  },
);

Then(/^\w+ finds the events "([^"]*)"$/, ({ world }, titles: string) => {
  expect(searchTitles.get(world)).toEqual(titles.split(", "));
});

Then(/^\w+ finds no events$/, ({ world }) => {
  expect(searchTitles.get(world)).toEqual([]);
});
