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
import { createNoteAs, headersFor } from "../support/factories/notes.js";
import type { MentionNotice, NotesWorld } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";

const { Given, When, Then } = createBdd(test);

const NOTE_MENTIONED = "note-mentioned";

const notesOf = (world: ScenarioWorld): NotesWorld => {
  world.notes ??= { notes: {}, viewedVersions: {}, activeFamilies: {} };
  return world.notes;
};

const createFamilyNote = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  family: string,
  content: string,
): Promise<JsonResponse> => {
  const familyId = familyIdNamed(world, family);
  const response = await createNoteAs(
    world.api,
    await sessionOf(world, who),
    { scope: "family", title, content },
    familyId,
  );
  expect(response.status, `${who} could not save ${title}`).toBe(201);
  // TEMP DIAG (OG-234 CI investigation): log what the author can mention on this note.
  const noteIdDiag = (response.body as { id: string }).id;
  const mentionablesDiag = await world.api.get(`/api/notes/${noteIdDiag}/mentionables`, {
    headers: headersFor(await sessionOf(world, who), familyId),
    failOnStatusCode: false,
  });
  console.log(
    `MENTION-DIAG mentionables author=${who} family=${family} status=${mentionablesDiag.status()} body=${await mentionablesDiag.text()} content=${content}`,
  );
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
    const [mention] = await unreadMentionsOf(world, who);
    expect(mention, `${who} has no mention notice`).toBeDefined();
    expect(Object.keys(mention?.data ?? {}).sort()).toEqual(
      ["mentionedByDisplayName", "mentionedByUserId", "noteId"].sort(),
    );
    expect(JSON.stringify(mention)).not.toContain("pasta");
    expect(JSON.stringify(mention)).not.toContain("Weekly menu");
  },
);

Then(/^(Ben|Cara) has no unread inbox items$/, async ({ world }, who: string) => {
  expect(await unreadMentionsOf(world, who)).toEqual([]);
  const inbox = await listOwnNotifications(world.api, await sessionOf(world, who));
  expect(inbox.body.notifications.filter((item) => item.readAt === null)).toEqual([]);
});
