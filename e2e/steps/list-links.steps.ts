// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { errorResponseSchema } from "@offgrid/contracts";
import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import {
  createListAs,
  restoreListAs,
  shareListAs,
  trashListAs,
} from "../support/factories/lists.js";
import type { ListsWorld, StoredList } from "../support/factories/types.js";
import { bearer } from "../support/family-sessions.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import {
  attemptLink,
  endpointNamed,
  LINKS,
  linkScenario,
  linkSettled,
  listLinks,
  titlesVisibleIn,
} from "../support/link-scenario.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";

const { Given, When, Then } = createBdd(test);

const settle = { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS };

const listsOf = (world: ScenarioWorld): ListsWorld => {
  world.lists ??= { lists: {} };
  return world.lists;
};

const storedListOf = (world: ScenarioWorld, title: string): StoredList => {
  const list = listsOf(world).lists[title];
  if (list === undefined) {
    throw new Error(`The list ${title} was not set up in this scenario.`);
  }
  return list;
};

const createListFor = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  family: string | undefined,
): Promise<void> => {
  const session = await sessionOf(world, who);
  const familyId = family === undefined ? null : familyIdNamed(world, family);
  let response: JsonResponse | undefined;
  await eventually(async () => {
    response = await createListAs(
      world.api,
      session,
      { scope: familyId === null ? "personal" : "family", title, listType: "shopping" },
      familyId,
    );
    expect(response.status, `${who} could not create the list ${title}`).toBe(201);
  }, settle);
  const created = (response as JsonResponse).body as { id: string };
  listsOf(world).lists[title] = { id: created.id, title, ownerName: who, familyId };
  if (family !== undefined) {
    linkScenario(world).familyOfEntity.set(created.id, family);
  }
};

const waitUntilListLinksReadable = (
  world: ScenarioWorld,
  who: string,
  title: string,
  readable: boolean,
): Promise<void> =>
  eventually(async () => {
    const response = await listLinks(world, who, title);
    expect(response.status() === 200).toBe(readable);
  }, settle);

const removeLinkBetween = async (
  world: ScenarioWorld,
  who: string,
  firstTitle: string,
  secondTitle: string,
): Promise<void> => {
  const first = await endpointNamed(world, firstTitle);
  const second = await endpointNamed(world, secondTitle);
  const recorded = linkScenario(world).links.find(
    (link) =>
      (link.sourceId === first.entityId && link.targetId === second.entityId) ||
      (link.sourceId === second.entityId && link.targetId === first.entityId),
  );
  if (recorded === undefined) {
    throw new Error(`No link between ${firstTitle} and ${secondTitle} was made in this scenario.`);
  }
  const response = await world.api.delete(`${LINKS}/${recorded.id}`, {
    headers: bearer(await sessionOf(world, who)),
    failOnStatusCode: false,
  });
  expect(response.status(), `${who} could not remove the link`).toBe(204);
};

const expectLinkTitle = async (
  world: ScenarioWorld,
  who: string,
  entityTitle: string,
  linkTitle: string,
  present: boolean,
): Promise<void> => {
  await eventually(async () => {
    const titles = await titlesVisibleIn(world, who, entityTitle);
    if (present) {
      expect(titles).toContain(linkTitle);
    } else {
      expect(titles ?? []).not.toContain(linkTitle);
    }
  }, settle);
};

Given(
  /^(\w+) has a personal shopping list "([^"]*)"$/,
  async ({ world }, who: string, title: string) => {
    await createListFor(world, who, title, undefined);
  },
);

Given(
  /^(\w+) has a family shopping list "([^"]*)" in the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string) => {
    await createListFor(world, who, title, family);
  },
);

Given(
  /^(\w+) has shared the list "([^"]*)" with (\w+) for (viewing|editing)$/,
  async ({ world }, who: string, title: string, target: string, level: string) => {
    const list = storedListOf(world, title);
    const owner = await sessionOf(world, who);
    const sharedWithUserId = (await sessionOf(world, target)).userId;
    await expect
      .poll(async () => {
        const response = await shareListAs(
          world.api,
          owner,
          list.id,
          {
            sharedWithUserId,
            accessType: level === "editing" ? "edit" : "view",
          },
          list.familyId,
        );
        return response.status;
      }, settle)
      .toBe(201);
  },
);

Given(
  /^(\w+) has linked the list "([^"]*)" to the (?:note|file|event) "([^"]*)"$/,
  async ({ world }, who: string, listTitle: string, targetTitle: string) => {
    await linkSettled(world, who, listTitle, targetTitle);
  },
);

When(
  /^(\w+) links the list "([^"]*)" to the (?:note|file|event) "([^"]*)"$/,
  async ({ world }, who: string, listTitle: string, targetTitle: string) => {
    await linkSettled(world, who, listTitle, targetTitle);
  },
);

When(
  /^(\w+) tries to link the list "([^"]*)" to the (?:note|file|event|list) "([^"]*)"$/,
  async ({ world }, who: string, listTitle: string, targetTitle: string) => {
    await expect
      .poll(async () => {
        await attemptLink(world, who, listTitle, targetTitle);
        return world.response?.status;
      }, settle)
      .not.toBe(404);
  },
);

When(
  /^(\w+) removes the link between the list "([^"]*)" and the (?:note|file|event) "([^"]*)"$/,
  async ({ world }, who: string, listTitle: string, targetTitle: string) => {
    await removeLinkBetween(world, who, listTitle, targetTitle);
  },
);

When(
  /^(\w+) moves the list "([^"]*)" to the trash$/,
  async ({ world }, who: string, title: string) => {
    const list = storedListOf(world, title);
    const response = await trashListAs(
      world.api,
      await sessionOf(world, who),
      list.id,
      list.familyId,
    );
    expect(response.status, `${who} could not trash the list ${title}`).toBe(200);
    await waitUntilListLinksReadable(world, who, title, false);
  },
);

When(
  /^(\w+) restores the list "([^"]*)" from the trash$/,
  async ({ world }, who: string, title: string) => {
    const list = storedListOf(world, title);
    const response = await restoreListAs(
      world.api,
      await sessionOf(world, who),
      list.id,
      list.familyId,
    );
    expect(response.status, `${who} could not restore the list ${title}`).toBe(200);
    await waitUntilListLinksReadable(world, who, title, true);
  },
);

When(
  /^(\w+) opens the links of the (?:list|note) "([^"]*)"$/,
  async ({ world }, who: string, title: string) => {
    await waitUntilListLinksReadable(world, who, title, true);
  },
);

Then(
  /^(\w+) sees the list "([^"]*)" in the links of the (?:note|file|event) "([^"]*)"$/,
  async ({ world }, who: string, listTitle: string, entityTitle: string) => {
    await expectLinkTitle(world, who, entityTitle, listTitle, true);
  },
);

Then(
  /^(\w+) sees the (?:note|file|event) "([^"]*)" in the links of the list "([^"]*)"$/,
  async ({ world }, who: string, linkTitle: string, listTitle: string) => {
    await expectLinkTitle(world, who, listTitle, linkTitle, true);
  },
);

Then(
  /^(\w+) sees no list "([^"]*)" in the links of the (?:note|file|event) "([^"]*)"$/,
  async ({ world }, who: string, listTitle: string, entityTitle: string) => {
    await expectLinkTitle(world, who, entityTitle, listTitle, false);
  },
);

Then(
  /^(\w+) sees no (?:note|file|event) "([^"]*)" in the links of the list "([^"]*)"$/,
  async ({ world }, who: string, linkTitle: string, listTitle: string) => {
    await expectLinkTitle(world, who, listTitle, linkTitle, false);
  },
);

Then(/^\w+ is told lists cannot be linked to each other$/, ({ world }) => {
  expect(world.response?.status).toBe(422);
  expect(errorResponseSchema.parse(world.response?.body).code).toBe("LINK_PAIR_NOT_ALLOWED");
});

Then(/^\w+ is told he may not change the links of the list$/, ({ world }) => {
  expect(world.response?.status).toBe(403);
});
