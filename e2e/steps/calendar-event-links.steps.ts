// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { bearer } from "../support/family-sessions.js";
import { sessionOf } from "../support/factories/calendar-events.js";
import { expect, test } from "../support/fixtures.js";
import {
  attemptLink,
  endpointNamed,
  expectNoLinks,
  familyEventOf,
  familyHeader,
  LINKS,
  linkScenario,
  linkSettled,
  ownEventOf,
  recordResponse,
  titlesVisibleIn,
} from "../support/link-scenario.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";

const { Given, When, Then } = createBdd(test);

Given(/^Cara belongs to a family of her own$/, async ({ world }) => {
  const cara = await sessionOf(world, "Cara");
  const response = await world.api.post("/api/families", {
    headers: bearer(cara),
    data: { name: "Cara family" },
    failOnStatusCode: false,
  });
  expect(response.status(), "Cara could not create her family").toBe(201);
});

Given(
  /^Anna has an event "([^"]*)" in a family calendar of "([^"]*)"$/,
  async ({ world }, title: string, family: string) => {
    await familyEventOf(world, "Anna", family, title);
  },
);

Given(
  /^Anna has linked the event "([^"]*)" to the event "([^"]*)"$/,
  async ({ world }, sourceTitle: string, targetTitle: string) => {
    await linkSettled(world, "Anna", sourceTitle, targetTitle);
  },
);

Given(
  /^Ben has linked his own event "([^"]*)" to the event "([^"]*)"$/,
  async ({ world }, ownTitle: string, targetTitle: string) => {
    await ownEventOf(world, "Ben", ownTitle);
    await linkSettled(world, "Ben", ownTitle, targetTitle);
  },
);

When(
  /^Anna links the event "([^"]*)" to the event "([^"]*)"$/,
  async ({ world }, sourceTitle: string, targetTitle: string) => {
    await linkSettled(world, "Anna", sourceTitle, targetTitle);
  },
);

When(
  /^Anna removes the link between "([^"]*)" and "([^"]*)"$/,
  async ({ world }, sourceTitle: string, targetTitle: string) => {
    const source = await endpointNamed(world, sourceTitle);
    const target = await endpointNamed(world, targetTitle);
    const link = linkScenario(world).links.find(
      (candidate) =>
        candidate.sourceId === source.entityId && candidate.targetId === target.entityId,
    );
    expect(link, `no link from "${sourceTitle}" to "${targetTitle}" was made`).toBeDefined();
    const session = await sessionOf(world, "Anna");
    const response = await world.api.delete(`${LINKS}/${link?.id ?? ""}`, {
      headers: { ...bearer(session), ...familyHeader(world, "Anna", link?.familyName) },
      failOnStatusCode: false,
    });
    await recordResponse(world, response);
  },
);

When(
  /^Cara tries to link her own event to the event "([^"]*)"$/,
  async ({ world }, targetTitle: string) => {
    await ownEventOf(world, "Cara", "Cara own event");
    await attemptLink(world, "Cara", "Cara own event", targetTitle);
  },
);

When(
  /^Ben tries to link his own event to the event "([^"]*)"$/,
  async ({ world }, targetTitle: string) => {
    await ownEventOf(world, "Ben", "Ben own event");
    await attemptLink(world, "Ben", "Ben own event", targetTitle);
  },
);

When(
  /^Ben links his own event "([^"]*)" to the event "([^"]*)"$/,
  async ({ world }, ownTitle: string, targetTitle: string) => {
    await ownEventOf(world, "Ben", ownTitle);
    await linkSettled(world, "Ben", ownTitle, targetTitle);
  },
);

Then(
  /^Anna sees the link to "([^"]*)" in the links of "([^"]*)"$/,
  async ({ world }, targetTitle: string, entityTitle: string) => {
    await eventually(
      async () => {
        const titles = await titlesVisibleIn(world, "Anna", entityTitle);
        expect(titles).toContain(targetTitle);
      },
      { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
    );
  },
);

Then(
  /^Ben sees the link to "([^"]*)" in the links of "([^"]*)"$/,
  async ({ world }, targetTitle: string, entityTitle: string) => {
    await eventually(
      async () => {
        const titles = await titlesVisibleIn(world, "Ben", entityTitle);
        expect(titles).toContain(targetTitle);
      },
      { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
    );
  },
);

Then(/^Anna sees no links in the links of "([^"]*)"$/, async ({ world }, entityTitle: string) => {
  await eventually(async () => expectNoLinks(await titlesVisibleIn(world, "Anna", entityTitle)), {
    timeout: MEMBER_READY_TIMEOUT_MS,
    interval: MEMBER_READY_INTERVAL_MS,
  });
});

Then(/^Cara sees no links in the links of "([^"]*)"$/, async ({ world }, entityTitle: string) => {
  expectNoLinks(await titlesVisibleIn(world, "Cara", entityTitle));
});

Then(
  /^Ben cannot see the links in the links of "([^"]*)"$/,
  async ({ world }, entityTitle: string) => {
    await eventually(async () => expectNoLinks(await titlesVisibleIn(world, "Ben", entityTitle)), {
      timeout: MEMBER_READY_TIMEOUT_MS,
      interval: MEMBER_READY_INTERVAL_MS,
    });
  },
);

Then(/^Cara is told the event cannot be found$/, ({ world }) => {
  expect(world.response?.status).toBe(404);
});

Then(/^Ben is told the event cannot be found$/, ({ world }) => {
  expect(world.response?.status).toBe(404);
});
