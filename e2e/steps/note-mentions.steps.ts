// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import {
  listOwnNotifications,
  waitForOwnNotifications,
} from "../support/factories/notifications.js";
import type { NotificationList } from "../support/factories/notifications.js";
import { createNoteAs, headersFor, purgeNoteAs } from "../support/factories/notes.js";
import type { MentionNotice, NotesWorld } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";

const { Given, When, Then } = createBdd(test);

const NOTE_MENTIONED = "note-mentioned";

const notesOf = (world: ScenarioWorld): NotesWorld => {
  world.notes ??= { notes: {}, viewedVersions: {}, activeFamilies: {} };
  return world.notes;
};

// A mention is stored only for people the author can see in the audience, and the
// names come from the notes user directory, which is filled by an event subscriber.
// Wait until the author's mentionable list shows the person before saving the mention.
const waitUntilMentionable = async (
  world: ScenarioWorld,
  author: string,
  familyId: string,
  mentioned: string,
): Promise<void> => {
  const session = await sessionOf(world, author);
  await expect
    .poll(
      async () => {
        const probe = await createNoteAs(
          world.api,
          session,
          { scope: "family", title: "mention readiness probe", content: "probe" },
          familyId,
        );
        if (probe.status !== 201) {
          return `probe create ${probe.status}`;
        }
        const probeId = (probe.body as { id: string }).id;
        const list = await world.api.get(`/api/notes/${probeId}/mentionables`, {
          headers: headersFor(session, familyId),
          failOnStatusCode: false,
        });
        await purgeNoteAs(world.api, session, probeId, familyId);
        const body = (await list.json()) as { users: { displayName: string }[] };
        return body.users.some((user) => user.displayName === mentioned);
      },
      { timeout: 30_000, intervals: [500] },
    )
    .toBe(true);
};

const createFamilyNote = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  family: string,
  content: string,
): Promise<JsonResponse> => {
  const familyId = familyIdNamed(world, family);
  const mentioned = /@(\w+)/.exec(content)?.[1];
  if (
    mentioned !== undefined &&
    (world.calendarEvents?.members[family] ?? []).includes(mentioned)
  ) {
    await waitUntilMentionable(world, who, familyId, mentioned);
  }
  const response = await createNoteAs(
    world.api,
    await sessionOf(world, who),
    { scope: "family", title, content },
    familyId,
  );
  expect(response.status, `${who} could not save ${title}`).toBe(201);
  notesOf(world).notes[title] = {
    id: (response.body as { id: string }).id,
    title,
    ownerName: who,
    familyId,
  };
  world.response = response;
  return response;
};

const mentionsOf = (list: NotificationList): MentionNotice[] =>
  list.notifications.filter(
    (item): item is MentionNotice => item.type === NOTE_MENTIONED && item.readAt === null,
  );

const unreadMentionsOf = async (world: ScenarioWorld, who: string): Promise<MentionNotice[]> => {
  const inbox = await listOwnNotifications(world.api, await sessionOf(world, who));
  expect(inbox.status).toBe(200);
  return mentionsOf(inbox.body);
};

When(
  /^(\w+) saves the family note "([^"]*)" in "([^"]*)" with the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string, content: string) => {
    await createFamilyNote(world, who, title, family, content);
  },
);

Given(
  /^(\w+) has saved the family note "([^"]*)" in "([^"]*)" with the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string, content: string) => {
    await createFamilyNote(world, who, title, family, content);
  },
);

Then(
  /^(\w+) has one unread inbox item about a mention by (\w+)$/,
  async ({ world }, who: string, author: string) => {
    const session = await sessionOf(world, who);
    const inbox = await waitForOwnNotifications(
      world.api,
      session,
      (body) => mentionsOf(body).length > 0,
    );
    const mentions = mentionsOf(inbox.body);
    expect(mentions).toHaveLength(1);
    expect(mentions[0]?.data.mentionedByDisplayName).toBe(author);
  },
);

Then(
  /^the inbox item of (\w+) shows no title and no text of the note$/,
  async ({ world }, who: string) => {
    const session = await sessionOf(world, who);
    const inbox = await waitForOwnNotifications(
      world.api,
      session,
      (body) => mentionsOf(body).length > 0,
    );
    const [mention] = mentionsOf(inbox.body);
    expect(mention, `${who} has no mention notice`).toBeDefined();
    expect(Object.keys(mention?.data ?? {}).sort()).toEqual(
      ["mentionedByDisplayName", "mentionedByUserId", "noteId"].sort(),
    );
    expect(JSON.stringify(mention)).not.toContain("pasta");
    expect(JSON.stringify(mention)).not.toContain("Weekly menu");
  },
);

Then(/^(Ben|Cara|Dan) has no unread inbox items$/, async ({ world }, who: string) => {
  expect(await unreadMentionsOf(world, who)).toEqual([]);
  const inbox = await listOwnNotifications(world.api, await sessionOf(world, who));
  expect(inbox.body.notifications.filter((item) => item.readAt === null)).toEqual([]);
});
