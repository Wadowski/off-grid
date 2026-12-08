// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { errorResponseSchema } from "@offgrid/contracts";
import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import { createFamilyOfOwn } from "../support/factories/family-of-own.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import { listNoteFoldersAs, moveNoteAs } from "../support/factories/note-folders.js";
import {
  listNoteSharesAs,
  listSharedWithMeAs,
  memberFamilyIdAs,
  removeNoteShareAs,
  shareNoteAs,
  updateNoteShareAs,
} from "../support/factories/note-shares.js";
import {
  listOwnNotifications,
  waitForOwnNotifications,
} from "../support/factories/notifications.js";
import {
  getNoteAs,
  listNotesAs,
  patchNoteAs,
  purgeNoteAs,
  setNoteFlagAs,
  trashNoteAs,
} from "../support/factories/notes.js";
import type { NotesWorld, ShareLevel, StoredNote } from "../support/factories/types.js";
import { bearer } from "../support/family-sessions.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";

const { Given, When, Then } = createBdd(test);

const LEVELS: Record<string, ShareLevel> = { viewing: "view", editing: "edit" };
const SELF_WORDS = ["herself", "himself"];
const SETTLE_TIMEOUT_MS = 8_000;
const SETTLE_INTERVAL_MS = 200;
const TARGET_REFUSED_MESSAGE = "This person cannot be chosen.";
const NOTICE_DATA_KEYS = ["noteId", "sharedByDisplayName", "sharedByUserId"];

const notesOf = (world: ScenarioWorld): NotesWorld => {
  world.notes ??= { notes: {}, viewedVersions: {}, activeFamilies: {} };
  return world.notes;
};

const storedNoteOf = (world: ScenarioWorld, title: string): StoredNote => {
  const note = notesOf(world).notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  return note;
};

const recordResponse = (world: ScenarioWorld, response: JsonResponse): JsonResponse => {
  world.response = response;
  return response;
};

const bodyOf = <T>(response: JsonResponse): T => response.body as T;

const isAccepted = (response: JsonResponse): boolean =>
  response.status >= 200 && response.status < 300;

const expectAccepted = (response: JsonResponse, who: string, action: string): void => {
  expect(isAccepted(response), `${who} could not ${action}: status ${response.status}`).toBe(true);
};

const wait = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, SETTLE_INTERVAL_MS));

const retriedWhile = async (
  attempt: () => Promise<JsonResponse>,
  retryStatus: number,
): Promise<JsonResponse> => {
  const deadline = Date.now() + SETTLE_TIMEOUT_MS;
  let response = await attempt();
  while (response.status === retryStatus && Date.now() < deadline) {
    await wait();
    response = await attempt();
  }
  return response;
};

const targetIdOf = async (world: ScenarioWorld, who: string, target: string): Promise<string> =>
  (await sessionOf(world, SELF_WORDS.includes(target) ? who : target)).userId;

const memberFamilyOf = async (
  world: ScenarioWorld,
  who: string,
  title: string,
): Promise<string | null> =>
  memberFamilyIdAs(world.api, await sessionOf(world, who), storedNoteOf(world, title).familyId);

const shareAs = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  sharedWithUserId: string,
  accessType: ShareLevel,
): Promise<JsonResponse> => {
  const session = await sessionOf(world, who);
  const note = storedNoteOf(world, title);
  return retriedWhile(
    async () =>
      shareNoteAs(
        world.api,
        session,
        note.id,
        { sharedWithUserId, accessType },
        await memberFamilyOf(world, who, title),
      ),
    400,
  );
};

const isAdminDeclared = (world: ScenarioWorld, who: string): boolean =>
  notesOf(world).familyAdmins?.includes(who) === true;

const removeShareAs = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  sharedWithUserId: string,
): Promise<JsonResponse> => {
  const session = await sessionOf(world, who);
  const note = storedNoteOf(world, title);
  const attempt = async () =>
    removeNoteShareAs(
      world.api,
      session,
      note.id,
      sharedWithUserId,
      await memberFamilyOf(world, who, title),
    );
  return isAdminDeclared(world, who) ? retriedWhile(attempt, 403) : attempt();
};

const sharedTitlesOf = async (world: ScenarioWorld, who: string): Promise<string[]> =>
  (await listSharedWithMeAs(world.api, await sessionOf(world, who))).flatMap((group) =>
    group.notes.map((note) => note.title),
  );

const expectSharedTitles = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  present: boolean,
): Promise<void> => {
  await eventually(
    async () => {
      expect(await sharedTitlesOf(world, who)).toEqual(
        present ? expect.arrayContaining([title]) : expect.not.arrayContaining([title]),
      );
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
};

const noteAs = async (world: ScenarioWorld, who: string, note: StoredNote): Promise<JsonResponse> =>
  getNoteAs(world.api, await sessionOf(world, who), note.id);

const currentVersionAs = async (
  world: ScenarioWorld,
  who: string,
  note: StoredNote,
): Promise<number> => {
  const response = await noteAs(world, who, note);
  expect(response.status, `${who} cannot read ${note.title}`).toBe(200);
  return bodyOf<{ version: number }>(response).version;
};

Given(/^Dan belongs to a family of his own$/, async ({ world }) => {
  await createFamilyOfOwn(world, "Dan");
});

Given(
  /^(\w+) is an admin of the family "([^"]*)"$/,
  async ({ world }, who: string, family: string) => {
    const admin = await sessionOf(world, `${family} admin`);
    const member = await sessionOf(world, who);
    const response = await world.api.patch(
      `/api/families/${familyIdNamed(world, family)}/members/${member.userId}`,
      { headers: bearer(admin), data: { role: "admin" }, failOnStatusCode: false },
    );
    expect(response.status(), `${who} could not be made an admin`).toBe(200);
    notesOf(world).familyAdmins = [...(notesOf(world).familyAdmins ?? []), who];
  },
);

Given(
  /^(\w+) has shared the note "([^"]*)" with (\w+) for (viewing|editing)$/,
  async ({ world }, who: string, title: string, target: string, level: string) => {
    const response = await shareAs(
      world,
      who,
      title,
      await targetIdOf(world, who, target),
      LEVELS[level] ?? "view",
    );
    expectAccepted(response, who, `share ${title} with ${target}`);
  },
);

Given(/^(\w+) has opened the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const note = storedNoteOf(world, title);
  notesOf(world).viewedVersions[`${who}||${title}`] = await currentVersionAs(world, who, note);
});

Given(
  /^(\w+) has edited the note "([^"]*)" to the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    const note = storedNoteOf(world, title);
    const expectedVersion = await currentVersionAs(world, who, note);
    const response = await patchNoteAs(
      world.api,
      await sessionOf(world, who),
      note.id,
      { expectedVersion, content },
      note.familyId,
    );
    expectAccepted(response, who, `edit ${title}`);
  },
);

When(
  /^(\w+) shares the note "([^"]*)" with (\w+) for (viewing|editing)$/,
  async ({ world }, who: string, title: string, target: string, level: string) => {
    const response = await shareAs(
      world,
      who,
      title,
      await targetIdOf(world, who, target),
      LEVELS[level] ?? "view",
    );
    expectAccepted(recordResponse(world, response), who, `share ${title} with ${target}`);
  },
);

When(
  /^(\w+) tries to share the note "([^"]*)" with (\w+) for (viewing|editing)$/,
  async ({ world }, who: string, title: string, target: string, level: string) => {
    const session = await sessionOf(world, who);
    recordResponse(
      world,
      await shareNoteAs(
        world.api,
        session,
        storedNoteOf(world, title).id,
        {
          sharedWithUserId: await targetIdOf(world, who, target),
          accessType: LEVELS[level] ?? "view",
        },
        await memberFamilyOf(world, who, title),
      ),
    );
  },
);

When(
  /^(\w+) tries to share the note "([^"]*)" with a person who has no account$/,
  async ({ world }, who: string, title: string) => {
    recordResponse(
      world,
      await shareNoteAs(
        world.api,
        await sessionOf(world, who),
        storedNoteOf(world, title).id,
        {
          sharedWithUserId: randomUUID(),
          accessType: "view",
        },
        await memberFamilyOf(world, who, title),
      ),
    );
  },
);

When(
  /^(\w+) changes the share of the note "([^"]*)" with (\w+) to (viewing|editing)$/,
  async ({ world }, who: string, title: string, target: string, level: string) => {
    const response = await updateNoteShareAs(
      world.api,
      await sessionOf(world, who),
      storedNoteOf(world, title).id,
      await targetIdOf(world, who, target),
      LEVELS[level] ?? "view",
      await memberFamilyOf(world, who, title),
    );
    expectAccepted(recordResponse(world, response), who, `change the share of ${title}`);
  },
);

When(
  /^(\w+) removes the share of the note "([^"]*)" with (\w+)$/,
  async ({ world }, who: string, title: string, target: string) => {
    const response = await removeShareAs(world, who, title, await targetIdOf(world, who, target));
    expectAccepted(recordResponse(world, response), who, `remove the share of ${title}`);
  },
);

When(
  /^(\w+) tries to remove the share of the note "([^"]*)" with (\w+)$/,
  async ({ world }, who: string, title: string, target: string) => {
    recordResponse(
      world,
      await removeShareAs(world, who, title, await targetIdOf(world, who, target)),
    );
  },
);

When(/^(\w+) leaves the shared note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const response = await removeShareAs(world, who, title, (await sessionOf(world, who)).userId);
  expectAccepted(recordResponse(world, response), who, `leave ${title}`);
});

When(
  /^(\w+) tries to open the shares of the note "([^"]*)"$/,
  async ({ world }, who: string, title: string) => {
    recordResponse(
      world,
      await listNoteSharesAs(
        world.api,
        await sessionOf(world, who),
        storedNoteOf(world, title).id,
        await memberFamilyOf(world, who, title),
      ),
    );
  },
);

When(/^(\w+) opens his shared notes$/, async ({ world }, who: string) => {
  notesOf(world).lastShared = await listSharedWithMeAs(world.api, await sessionOf(world, who));
});

When(
  /^(\w+) tries to save the note "([^"]*)" with the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    const note = storedNoteOf(world, title);
    const expectedVersion = await currentVersionAs(world, who, note);
    recordResponse(
      world,
      await patchNoteAs(world.api, await sessionOf(world, who), note.id, {
        expectedVersion,
        content,
      }),
    );
  },
);

When(
  /^(\w+) tries to (delete|pin|archive) the note "([^"]*)"$/,
  async ({ world }, who: string, action: string, title: string) => {
    const session = await sessionOf(world, who);
    const noteId = storedNoteOf(world, title).id;
    const response =
      action === "delete"
        ? await trashNoteAs(world.api, session, noteId)
        : await setNoteFlagAs(
            world.api,
            session,
            noteId,
            action === "pin" ? "pin" : "archive",
            true,
          );
    recordResponse(world, response);
  },
);

When(
  /^(\w+) tries to delete the note "([^"]*)" for good$/,
  async ({ world }, who: string, title: string) => {
    recordResponse(
      world,
      await purgeNoteAs(world.api, await sessionOf(world, who), storedNoteOf(world, title).id),
    );
  },
);

When(
  /^(\w+) tries to move the note "([^"]*)" into a folder$/,
  async ({ world }, who: string, title: string) => {
    recordResponse(
      world,
      await moveNoteAs(
        world.api,
        await sessionOf(world, who),
        storedNoteOf(world, title).id,
        { folderId: randomUUID() },
        null,
      ),
    );
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" in (?:his|her) shared notes$/,
  async ({ world }, who: string, title: string) => {
    await expectSharedTitles(world, who, title, true);
  },
);

Then(
  /^(\w+) sees no note "([^"]*)" in (?:his|her) shared notes$/,
  async ({ world }, who: string, title: string) => {
    await expectSharedTitles(world, who, title, false);
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" with the content "([^"]*)" in his shared notes$/,
  async ({ world }, who: string, title: string, content: string) => {
    await expectSharedTitles(world, who, title, true);
    const groups = await listSharedWithMeAs(world.api, await sessionOf(world, who));
    const listed = groups.flatMap((group) => group.notes).find((note) => note.title === title);
    const response = await getNoteAs(world.api, await sessionOf(world, who), listed?.id ?? "");
    expect(bodyOf<{ content: string }>(response).content).toBe(content);
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" under (\w+)$/,
  async ({ world }, _who: string, title: string, sharer: string) => {
    const sharerId = (await sessionOf(world, sharer)).userId;
    const group = notesOf(world).lastShared?.find((entry) => entry.sharedByUserId === sharerId);
    expect(group?.notes.map((note) => note.title)).toContain(title);
  },
);

Then(
  /^(\w+) sees no note "([^"]*)" in his personal notes$/,
  async ({ world }, who: string, title: string) => {
    const entries = await listNotesAs(world.api, await sessionOf(world, who), {
      scope: "personal",
    });
    expect(entries.map((entry) => entry.title)).not.toContain(title);
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" with the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    const response = await noteAs(world, who, storedNoteOf(world, title));
    expect(response.status).toBe(200);
    expect(bodyOf<{ content: string }>(response).content).toBe(content);
  },
);

Then(/^(\w+) can edit the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const note = storedNoteOf(world, title);
  const response = await noteAs(world, who, note);
  expect(response.status, `${who} cannot open ${title}`).toBe(200);
  expect(bodyOf<{ access: string }>(response).access).toBe("edit");
});

Then(/^(\w+) sees no note folder "([^"]*)"$/, async ({ world }, who: string, name: string) => {
  const folders = await listNoteFoldersAs(world.api, await sessionOf(world, who));
  expect(folders.map((folder) => folder.name)).not.toContain(name);
});

Then(/^\w+ is told the note change is not allowed$/, ({ world }) => {
  expect(world.response?.status).toBe(403);
  expect(errorResponseSchema.parse(world.response?.body).code).toBe("ACCESS_DENIED");
});

Then(/^\w+ is told this person cannot be chosen$/, ({ world }) => {
  expect(world.response?.status).toBe(400);
  expect(
    bodyOf<{ code: string; message: string }>(world.response ?? { status: 0, body: {} }),
  ).toEqual({ code: "VALIDATION_FAILED", message: TARGET_REFUSED_MESSAGE });
});

Then(
  /^(\w+) has one unread inbox item about a note shared by (\w+)$/,
  async ({ world }, who: string, sharer: string) => {
    const session = await sessionOf(world, who);
    const { body } = await waitForOwnNotifications(world.api, session, (list) =>
      list.notifications.some((notice) => notice.type === "note-shared"),
    );
    const notices = body.notifications.filter((notice) => notice.type === "note-shared");
    expect(notices).toHaveLength(1);
    expect(notices[0]?.readAt).toBeNull();
    expect(notices[0]?.data?.sharedByUserId).toBe((await sessionOf(world, sharer)).userId);
    expect(notices[0]?.data?.sharedByDisplayName).toBe(sharer);
  },
);

Then(
  /^the share notice for (\w+) shows no title and no text of the note$/,
  async ({ world }, who: string) => {
    const { body } = await listOwnNotifications(world.api, await sessionOf(world, who));
    const notice = body.notifications.find((item) => item.type === "note-shared");
    expect(Object.keys(notice?.data ?? {}).sort()).toEqual(NOTICE_DATA_KEYS);
    const serialized = JSON.stringify(notice);
    for (const note of Object.values(notesOf(world).notes)) {
      expect(serialized).not.toContain(note.title);
    }
  },
);
