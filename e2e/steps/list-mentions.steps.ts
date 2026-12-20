// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import { addListItemAs, createListAs, updateListItemAs } from "../support/factories/lists.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import {
  listOwnNotifications,
  waitForOwnNotifications,
} from "../support/factories/notifications.js";
import type { NotificationList } from "../support/factories/notifications.js";
import type {
  ListItemBody,
  ListsWorld,
  MentionNotice,
  StoredList,
  StoredListItem,
} from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";

const { Given, When, Then } = createBdd(test);

const LIST_MENTIONED = "list-mentioned";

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

const storedItemOf = (world: ScenarioWorld, text: string): StoredListItem => {
  const item = listsOf(world).items?.[text];
  if (item === undefined) {
    throw new Error(`The item ${text} was not set up in this scenario.`);
  }
  return item;
};

const rememberItem = (
  world: ScenarioWorld,
  text: string,
  item: ListItemBody,
  familyId: string | null,
): void => {
  const items = { ...listsOf(world).items };
  items[text] = { id: item.id, version: item.version, mentions: item.mentions, familyId };
  listsOf(world).items = items;
};

const isFamilyMemberNamed = (
  world: ScenarioWorld,
  familyId: string | null,
  text: string,
): boolean => {
  const mentioned = /@(\w+)/.exec(text)?.[1];
  const members = world.calendarEvents?.members ?? {};
  const family = Object.keys(members).find((name) => familyIdNamed(world, name) === familyId);
  return (
    mentioned !== undefined && family !== undefined && (members[family] ?? []).includes(mentioned)
  );
};

const createFamilyList = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  family: string,
): Promise<void> => {
  const session = await sessionOf(world, who);
  const familyId = familyIdNamed(world, family);
  let response: JsonResponse | undefined;
  await expect
    .poll(
      async () => {
        response = await createListAs(
          world.api,
          session,
          { scope: "family", title, listType: "shopping" },
          familyId,
        );
        return response.status;
      },
      { timeout: 30_000, intervals: [500] },
    )
    .toBe(201);
  const created = (response as JsonResponse).body as { id: string };
  listsOf(world).lists[title] = {
    id: created.id,
    title,
    ownerName: who,
    familyId,
    familyName: family,
  };
};

const addItem = async (
  world: ScenarioWorld,
  who: string,
  list: StoredList,
  text: string,
): Promise<void> => {
  const session = await sessionOf(world, who);
  const response = await addListItemAs(world.api, session, list.id, text, list.familyId);
  expect(response.status, `${who} could not add the item ${text}`).toBe(201);
  world.response = response;
  let item = response.body as ListItemBody;
  if (isFamilyMemberNamed(world, list.familyId, text)) {
    await expect
      .poll(
        async () => {
          if (item.mentions.length > 0) {
            return true;
          }
          const resaved = await updateListItemAs(
            world.api,
            session,
            item.id,
            { expectedVersion: item.version, text },
            list.familyId,
          );
          if (resaved.status === 200) {
            item = resaved.body as ListItemBody;
            world.response = resaved;
          }
          return item.mentions.length > 0;
        },
        { timeout: 30_000, intervals: [500] },
      )
      .toBe(true);
  }
  rememberItem(world, text, item, list.familyId);
};

const mentionsOf = (list: NotificationList): MentionNotice[] =>
  list.notifications.filter(
    (item): item is MentionNotice => item.type === LIST_MENTIONED && item.readAt === null,
  );

const waitForMentionNotice = async (
  world: ScenarioWorld,
  who: string,
): Promise<{ status: number; body: NotificationList }> => {
  const session = await sessionOf(world, who);
  try {
    return await waitForOwnNotifications(world.api, session, (body) => mentionsOf(body).length > 0);
  } catch (error) {
    const snapshot = await listOwnNotifications(world.api, session);
    throw new Error(
      `${who} has no list mention notice. Inbox: ${JSON.stringify(snapshot.body)}. Last item response: ${JSON.stringify(world.response?.body ?? null)}. Members: ${JSON.stringify(world.calendarEvents?.members ?? null)}. Lists: ${JSON.stringify(world.lists?.lists ?? null)}`,
      { cause: error },
    );
  }
};

Given(
  /^(\w+) has a family shopping list "([^"]*)" in the family "([^"]*)" with the item "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string, text: string) => {
    await createFamilyList(world, who, title, family);
    await addItem(world, who, storedListOf(world, title), text);
  },
);

When(
  /^(\w+) adds the item "([^"]*)" to the list "([^"]*)"$/,
  async ({ world }, who: string, text: string, title: string) => {
    await addItem(world, who, storedListOf(world, title), text);
  },
);

When(
  /^(\w+) changes the item "([^"]*)" to "([^"]*)"$/,
  async ({ world }, who: string, from: string, to: string) => {
    const session = await sessionOf(world, who);
    const current = storedItemOf(world, from);
    const response = await updateListItemAs(
      world.api,
      session,
      current.id,
      { expectedVersion: current.version, text: to },
      current.familyId,
    );
    expect(response.status, `${who} could not change the item ${from}`).toBe(200);
    const items = { ...listsOf(world).items };
    delete items[from];
    listsOf(world).items = items;
    rememberItem(world, to, response.body as ListItemBody, current.familyId);
    world.response = response;
  },
);

Then(
  /^(\w+) has one unread inbox item about a mention by (\w+) in a list$/,
  async ({ world }, who: string, author: string) => {
    const inbox = await waitForMentionNotice(world, who);
    const mentions = mentionsOf(inbox.body);
    expect(mentions).toHaveLength(1);
    expect(mentions[0]?.data.mentionedByDisplayName).toBe(author);
  },
);

Then(
  /^the inbox item of (\w+) shows no title and no text of the item$/,
  async ({ world }, who: string) => {
    const inbox = await waitForMentionNotice(world, who);
    const [mention] = mentionsOf(inbox.body);
    expect(mention, `${who} has no list mention notice`).toBeDefined();
    expect(Object.keys(mention?.data ?? {}).sort()).toEqual(
      ["itemId", "listId", "mentionedByDisplayName", "mentionedByUserId"].sort(),
    );
    expect(JSON.stringify(mention)).not.toContain("coffee");
    expect(JSON.stringify(mention)).not.toContain("Groceries");
  },
);

Then(/^the item "([^"]*)" is shown as plain text$/, async ({ world }, text: string) => {
  expect(storedItemOf(world, text).mentions).toEqual([]);
});
