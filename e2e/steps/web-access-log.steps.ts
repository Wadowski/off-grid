// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { bearer } from "../support/family-sessions.js";
import { expect, test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";
import { readWebContainerLog } from "../support/web-container-log.js";

const { When, Then } = createBdd(test);

const getThroughWebAddress = async (
  world: ScenarioWorld,
  pathAndQuery: string,
  signedIn: boolean,
): Promise<void> => {
  const headers = signedIn ? bearer(await ownSessionOf(world)) : {};
  world.lastWebRequestPath = pathAndQuery.split("?")[0];
  const response = await world.api.get(`${webBaseUrl()}${pathAndQuery}`, {
    headers,
    failOnStatusCode: false,
  });
  expect(response.status(), `${pathAndQuery.split("?")[0]} was not served`).toBeLessThan(500);
};

const searchParameter = (name: string, text: string): string =>
  new URLSearchParams({ [name]: text }).toString();

When(/^I search for "([^"]*)" through the web address$/, async ({ world }, text: string) => {
  await getThroughWebAddress(world, `/api/files/search?${searchParameter("q", text)}`, true);
});

When(
  /^I open the notes search for "([^"]*)" through the web address$/,
  async ({ world }, text: string) => {
    await getThroughWebAddress(world, `/notes?${searchParameter("q", text)}`, false);
  },
);

When(
  /^I search the calendar for "([^"]*)" through the web address$/,
  async ({ world }, text: string) => {
    const from = new Date().toISOString().slice(0, 10);
    await getThroughWebAddress(
      world,
      `/api/calendar/events?from=${from}&${searchParameter("query", text)}`,
      true,
    );
  },
);

const expectLogEntryFor = async (path: string): Promise<void> => {
  await eventually(async () => {
    const lines = await readWebContainerLog();
    expect(
      lines.some((line) => line.includes(`"GET ${path}`)),
      `the web access log has no entry for ${path}`,
    ).toBe(true);
  });
};

Then(/^the web access log has no entry containing "([^"]*)"$/, async ({ world }, text: string) => {
  expect(world.lastWebRequestPath, "no web request was made in this scenario").toBeDefined();
  await eventually(async () => {
    const lines = await readWebContainerLog();
    expect(lines.length, "the web access log is empty").toBeGreaterThan(0);
    expect(lines.filter((line) => line.includes(text))).toEqual([]);
  });
});

Then("the web access log has an entry for the files search", async () => {
  await expectLogEntryFor("/api/files/search");
});

Then("the web access log has an entry for the notes page", async () => {
  await expectLogEntryFor("/notes");
});

Then("the web access log has an entry for the calendar events search", async () => {
  await expectLogEntryFor("/api/calendar/events");
});
