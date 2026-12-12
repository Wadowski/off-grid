// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import {
  createNoteAs,
  getNoteAs,
  listNoteTagsAs,
  listNoteTrashAs,
  listNotesAs,
  listNotesResponseAs,
  patchNoteAs,
  purgeNoteAs,
  restoreNoteAs,
  setNoteFlagAs,
  toggleNoteTodoAs,
  trashNoteAs,
} from "../support/factories/notes.js";
import type {
  NoteListEntry,
  NoteTagCountEntry,
  NotesWorld,
  StoredNote,
} from "../support/factories/types.js";
import { eventually } from "../support/eventually.js";
import { leaveFamily } from "../support/family-sessions.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";

const { Given, When, Then } = createBdd(test);

const UNTITLED = "Untitled";
const CHANGED_BY_OTHER_CONTENT = "Changed by someone outside the note";
const CHARACTER = "a";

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

const viewKey = (who: string, device: string, title: string): string => `${who}|${device}|${title}`;

const createFor = async (
  world: ScenarioWorld,
  who: string,
  data: Record<string, unknown>,
  familyId: string | null,
): Promise<JsonResponse> =>
  recordResponse(world, await createNoteAs(world.api, await sessionOf(world, who), data, familyId));

const storeCreated = (
  world: ScenarioWorld,
  title: string,
  ownerName: string,
  familyId: string | null,
  response: JsonResponse,
): void => {
  expect(response.status, `${ownerName} could not create ${title}`).toBe(201);
  notesOf(world).notes[title] = {
    id: bodyOf<{ id: string }>(response).id,
    title,
    ownerName,
    familyId,
  };
};

const readNoteAs = async (
  world: ScenarioWorld,
  who: string,
  note: StoredNote,
  familyId: string | null,
): Promise<JsonResponse> => getNoteAs(world.api, await sessionOf(world, who), note.id, familyId);

const currentVersionAs = async (
  world: ScenarioWorld,
  who: string,
  note: StoredNote,
): Promise<number> => {
  const response = await readNoteAs(world, who, note, note.familyId);
  expect(response.status, `${who} cannot read ${note.title}`).toBe(200);
  return bodyOf<{ version: number }>(response).version;
};

const viewNoteAs = async (
  world: ScenarioWorld,
  who: string,
  device: string,
  title: string,
): Promise<void> => {
  const version = await currentVersionAs(world, who, storedNoteOf(world, title));
  notesOf(world).viewedVersions[viewKey(who, device, title)] = version;
};

const saveNoteAs = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  content: string,
  expectedVersion: number,
): Promise<JsonResponse> => {
  const note = storedNoteOf(world, title);
  return recordResponse(
    world,
    await patchNoteAs(
      world.api,
      await sessionOf(world, who),
      note.id,
      { expectedVersion, content },
      note.familyId,
    ),
  );
};

const saveFromViewAs = async (
  world: ScenarioWorld,
  who: string,
  device: string,
  title: string,
  content: string,
): Promise<JsonResponse> => {
  const version = notesOf(world).viewedVersions[viewKey(who, device, title)];
  expect(version, `${who} has not opened ${title}`).toBeDefined();
  return saveNoteAs(world, who, title, content, version ?? 0);
};

const saveWithoutOpeningAs = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  content: string,
): Promise<JsonResponse> => {
  const version = await currentVersionAs(world, who, storedNoteOf(world, title));
  return saveNoteAs(world, who, title, content, version);
};

const setFlagAs = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  flagPath: "pin" | "archive",
  on: boolean,
): Promise<JsonResponse> => {
  const note = storedNoteOf(world, title);
  return recordResponse(
    world,
    await setNoteFlagAs(
      world.api,
      await sessionOf(world, who),
      note.id,
      flagPath,
      on,
      note.familyId,
    ),
  );
};

const listPersonalAs = async (
  world: ScenarioWorld,
  who: string,
  extra: Record<string, string> = {},
): Promise<NoteListEntry[]> =>
  listNotesAs(world.api, await sessionOf(world, who), { scope: "personal", ...extra });

const listFamilyAs = async (
  world: ScenarioWorld,
  who: string,
  family: string,
): Promise<NoteListEntry[]> =>
  listNotesAs(
    world.api,
    await sessionOf(world, who),
    { scope: "family" },
    familyIdNamed(world, family),
  );

const visibleListOf = async (world: ScenarioWorld, who: string): Promise<NoteListEntry[]> =>
  notesOf(world).lastList ?? listPersonalAs(world, who);

const titlesOf = (entries: NoteListEntry[]): string[] => entries.map((entry) => entry.title);

const tagsOf = async (world: ScenarioWorld, title: string): Promise<string[]> => {
  const note = storedNoteOf(world, title);
  const response = await readNoteAs(world, note.ownerName, note, note.familyId);
  expect(response.status).toBe(200);
  return bodyOf<{ tags: string[] }>(response).tags;
};

const expectRefusal = (world: ScenarioWorld, status: number, code: string): void => {
  expect(world.response?.status).toBe(status);
  expect(bodyOf<{ code?: string }>(world.response ?? { status, body: undefined }).code).toBe(code);
};

const repeated = (length: number): string => CHARACTER.repeat(length);

const trashActionAs = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  action: "trash" | "restore" | "purge",
): Promise<JsonResponse> => {
  const note = storedNoteOf(world, title);
  const session = await sessionOf(world, who);
  const call = { trash: trashNoteAs, restore: restoreNoteAs, purge: purgeNoteAs }[action];
  return recordResponse(world, await call(world.api, session, note.id, note.familyId));
};

const trashListAs = async (
  world: ScenarioWorld,
  who: string,
  familyId: string | null,
): Promise<NoteListEntry[]> => listNoteTrashAs(world.api, await sessionOf(world, who), familyId);

Given(
  /^(\w+) has a personal note "([^"]*)"(?: with the content "([^"]*)")?$/,
  async ({ world }, who: string, title: string, content?: string) => {
    const response = await createFor(
      world,
      who,
      { scope: "personal", title, content: content ?? "" },
      null,
    );
    storeCreated(world, title, who, null, response);
  },
);

Given(
  /^(\w+) has a note "([^"]*)"(?: with the content "([^"]*)")? in the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string | undefined, family: string) => {
    const familyId = familyIdNamed(world, family);
    const response = await createFor(
      world,
      who,
      { scope: "family", title, content: content ?? "" },
      familyId,
    );
    storeCreated(world, title, who, familyId, response);
  },
);

Given(/^(\w+)'s active family is "([^"]*)"$/, ({ world }, who: string, family: string) => {
  notesOf(world).activeFamilies[who] = familyIdNamed(world, family);
});

Given(/^(\w+) has left the family "([^"]*)"$/, async ({ world }, who: string, family: string) => {
  const familyId = familyIdNamed(world, family);
  const session = await sessionOf(world, who);
  await leaveFamily(world.api, session, familyId);
  const familyNotes = Object.values(notesOf(world).notes).filter(
    (note) => note.familyId === familyId,
  );
  for (const note of familyNotes) {
    await eventually(async () => {
      const response = await getNoteAs(world.api, session, note.id, null);
      expect(response.status).toBe(404);
    });
    // TEMPORARY DIAGNOSTIC (OG-253): does the note come back after the 404?
    for (let i = 0; i < 6; i += 1) {
      const again = await getNoteAs(world.api, session, note.id, null);
      console.log(
        `FORMER-MEMBER-DIAG after-404 read=${i} status=${again.status} body=${JSON.stringify(again.body).slice(0, 240)}`,
      );
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
});

Given(
  /^(\w+) has opened the note "([^"]*)" on her phone$/,
  async ({ world }, who: string, title: string) => {
    await viewNoteAs(world, who, "phone", title);
  },
);

Given(
  /^(\w+) and (\w+) have both opened the note "([^"]*)"$/,
  async ({ world }, first: string, second: string, title: string) => {
    await viewNoteAs(world, first, "", title);
    await viewNoteAs(world, second, "", title);
  },
);

Given(
  /^(\w+) has edited the note "([^"]*)" on her laptop to the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    const version = await currentVersionAs(world, who, storedNoteOf(world, title));
    const response = await saveNoteAs(world, who, title, content, version);
    expect(response.status, `${who} could not edit ${title}`).toBe(200);
  },
);

Given(
  /^(\w+) has saved the note "([^"]*)" with the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    const version = await currentVersionAs(world, who, storedNoteOf(world, title));
    const response = await saveNoteAs(world, who, title, content, version);
    expect(response.status, `${who} could not save ${title}`).toBe(200);
  },
);

Given(/^(\w+) has pinned the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const response = await setFlagAs(world, who, title, "pin", true);
  expect(response.status, `${who} could not pin ${title}`).toBe(200);
});

Given(/^(\w+) has archived the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const response = await setFlagAs(world, who, title, "archive", true);
  expect(response.status, `${who} could not archive ${title}`).toBe(200);
});

When(
  /^(\w+) creates a personal note "([^"]*)" with the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    const response = await createFor(world, who, { scope: "personal", title, content }, null);
    if (response.status === 201) {
      storeCreated(world, title, who, null, response);
    }
  },
);

When(
  /^(\w+) creates a personal note with no title and the content "([^"]*)"$/,
  async ({ world }, who: string, content: string) => {
    await createFor(world, who, { scope: "personal", content }, null);
  },
);

When(
  /^(\w+) creates a personal note "([^"]*)" with a code block that contains "([^"]*)"$/,
  async ({ world }, who: string, title: string, inside: string) => {
    const content = `\`\`\`\n${inside}\n\`\`\``;
    const response = await createFor(world, who, { scope: "personal", title, content }, null);
    storeCreated(world, title, who, null, response);
  },
);

When(
  /^(\w+) creates a personal note with a title of (\d+) characters$/,
  async ({ world }, who: string, length: string) => {
    await createFor(world, who, { scope: "personal", title: repeated(Number(length)) }, null);
  },
);

When(
  /^(\w+) creates a personal note with content of (\d+) characters$/,
  async ({ world }, who: string, length: string) => {
    await createFor(
      world,
      who,
      { scope: "personal", title: "", content: repeated(Number(length)) },
      null,
    );
  },
);

When(/^(\w+) creates a family note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const familyId = notesOf(world).activeFamilies[who] ?? null;
  const response = await createFor(world, who, { scope: "family", title }, familyId);
  storeCreated(world, title, who, familyId, response);
});

When(
  /^(\w+) edits the note "([^"]*)" to the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    const version = await currentVersionAs(world, who, storedNoteOf(world, title));
    await saveNoteAs(world, who, title, content, version);
  },
);

When(
  /^(\w+) saves the note "([^"]*)" with the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    await saveFromViewAs(world, who, "", title, content);
  },
);

When(
  /^(\w+) saves the note "([^"]*)" without having opened it, with the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    await saveWithoutOpeningAs(world, who, title, content);
  },
);

When(
  /^(\w+) saves the note "([^"]*)" from her phone with the content "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string) => {
    await saveFromViewAs(world, who, "phone", title, content);
  },
);

When(/^(\w+) tries to open the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const response = await readNoteAs(world, who, storedNoteOf(world, title), null);
  // TEMPORARY DIAGNOSTIC (OG-253): what the former member got back.
  console.log(
    `FORMER-MEMBER-DIAG tries-to-open who=${who} status=${response.status} body=${JSON.stringify(response.body).slice(0, 400)}`,
  );
  recordResponse(world, response);
});

When(/^(\w+) tries to edit the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const note = storedNoteOf(world, title);
  const version = await currentVersionAs(world, note.ownerName, note);
  recordResponse(
    world,
    await patchNoteAs(
      world.api,
      await sessionOf(world, who),
      note.id,
      { expectedVersion: version, content: CHANGED_BY_OTHER_CONTENT },
      null,
    ),
  );
});

When(
  /^(\w+) pins the note "([^"]*)"(?: from her phone)?$/,
  async ({ world }, who: string, title: string) => {
    await setFlagAs(world, who, title, "pin", true);
  },
);

When(/^(\w+) unpins the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  await setFlagAs(world, who, title, "pin", false);
});

When(/^(\w+) archives the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  await setFlagAs(world, who, title, "archive", true);
});

When(/^(\w+) unarchives the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  await setFlagAs(world, who, title, "archive", false);
});

Given(/^(\w+) has deleted the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const response = await trashActionAs(world, who, title, "trash");
  expect(response.status, `${who} could not delete ${title}`).toBe(200);
});

const expectAccepted = (
  response: JsonResponse,
  who: string,
  action: string,
  title: string,
): void => {
  const accepted = response.status >= 200 && response.status < 300;
  expect(accepted, `${who} could not ${action} ${title}: status ${response.status}`).toBe(true);
};

When(/^(\w+) deletes the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  expectAccepted(await trashActionAs(world, who, title, "trash"), who, "delete", title);
});

When(/^(\w+) restores the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  expectAccepted(await trashActionAs(world, who, title, "restore"), who, "restore", title);
});

When(
  /^(\w+) confirms deleting the note "([^"]*)" for good$/,
  async ({ world }, who: string, title: string) => {
    expectAccepted(await trashActionAs(world, who, title, "purge"), who, "delete", title);
  },
);

When(/^(\w+) opens his notes$/, async ({ world }, who: string) => {
  notesOf(world).lastList = await listPersonalAs(world, who);
});

When(
  /^(\w+) opens the notes of the family "([^"]*)"$/,
  async ({ world }, who: string, family: string) => {
    notesOf(world).lastList = await listFamilyAs(world, who, family);
  },
);

When(
  /^(\w+) filters her notes by the tag "([^"]*)"$/,
  async ({ world }, who: string, tag: string) => {
    notesOf(world).lastList = await listPersonalAs(world, who, { tag });
  },
);

const listTagsAs = async (
  world: ScenarioWorld,
  who: string,
  query: Record<string, string>,
  familyId: string | null = null,
): Promise<NoteTagCountEntry[]> =>
  listNoteTagsAs(world.api, await sessionOf(world, who), query, familyId);

const tagCountOf = (world: ScenarioWorld, tag: string): number | undefined =>
  notesOf(world).lastTags?.find((entry) => entry.tag === tag)?.count;

const folderIdOf = (world: ScenarioWorld, folder: string): string => {
  const stored = notesOf(world).folders?.[folder];
  if (stored === undefined) {
    throw new Error(`The note folder ${folder} was not set up in this scenario.`);
  }
  return stored.id;
};

When(/^(\w+) opens her tags$/, async ({ world }, who: string) => {
  notesOf(world).lastTags = await listTagsAs(world, who, { scope: "personal" });
});

When(
  /^(\w+) opens the tags of the family "([^"]*)"$/,
  async ({ world }, who: string, family: string) => {
    notesOf(world).lastTags = await listTagsAs(
      world,
      who,
      { scope: "family" },
      familyIdNamed(world, family),
    );
  },
);

When(
  /^(\w+) opens the tags of the folder "([^"]*)"$/,
  async ({ world }, who: string, folder: string) => {
    notesOf(world).lastTags = await listTagsAs(world, who, {
      scope: "personal",
      folderId: folderIdOf(world, folder),
    });
  },
);

Then(
  /^(\w+) sees the tag "([^"]*)" on (\d+) notes?$/,
  ({ world }, who: string, tag: string, count: string) => {
    expect(tagCountOf(world, tag), `${who} does not see the tag ${tag}`).toBe(Number(count));
  },
);

Then(/^(\w+) sees no tag "([^"]*)"$/, ({ world }, _who: string, tag: string) => {
  expect(tagCountOf(world, tag)).toBeUndefined();
});

Then(/^\w+ is told the note was changed in the meantime$/, ({ world }) => {
  expectRefusal(world, 409, "VERSION_CONFLICT");
});

Then(/^\w+ is told the note cannot be found$/, ({ world }) => {
  expectRefusal(world, 404, "NOT_FOUND");
});

Then(/^\w+ is told the (?:title|content) is too long$/, ({ world }) => {
  expectRefusal(world, 400, "VALIDATION_FAILED");
});

Then("the conflict notice shows no title and no text of the note", ({ world }) => {
  const body = bodyOf<Record<string, unknown>>(world.response ?? { status: 0, body: undefined });
  expect(Object.keys(body).sort()).toEqual(["code", "currentVersion", "message"]);
  const serialized = JSON.stringify(body);
  for (const note of Object.values(notesOf(world).notes)) {
    expect(serialized).not.toContain(note.title);
  }
});

Then(
  /^(\w+) sees a personal note shown as "([^"]*)"$/,
  async ({ world }, who: string, shown: string) => {
    const entries = await listPersonalAs(world, who);
    expect(entries.map((entry) => (entry.title === "" ? UNTITLED : entry.title))).toContain(shown);
  },
);

Then(/^(\w+) sees no personal notes$/, async ({ world }, who: string) => {
  expect(await listPersonalAs(world, who)).toEqual([]);
});

Then(
  /^(\w+) sees the note "([^"]*)" in her personal notes$/,
  async ({ world }, who: string, title: string) => {
    expect(titlesOf(await listPersonalAs(world, who))).toContain(title);
  },
);

Then(
  /^(\w+) sees no note "([^"]*)" in her personal notes$/,
  async ({ world }, who: string, title: string) => {
    expect(titlesOf(await listPersonalAs(world, who))).not.toContain(title);
  },
);

Then(/^(\w+) sees the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  expect(titlesOf(await visibleListOf(world, who))).toContain(title);
});

Then(/^(\w+) sees no note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  expect(titlesOf(await visibleListOf(world, who))).not.toContain(title);
});

Then(
  /^(\w+) sees the note "([^"]*)" in her note trash$/,
  async ({ world }, who: string, title: string) => {
    expect(titlesOf(await trashListAs(world, who, null))).toContain(title);
  },
);

Then(
  /^(\w+) sees no note "([^"]*)" in her note trash$/,
  async ({ world }, who: string, title: string) => {
    expect(titlesOf(await trashListAs(world, who, null))).not.toContain(title);
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" in the note trash of the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string) => {
    expect(titlesOf(await trashListAs(world, who, familyIdNamed(world, family)))).toContain(title);
  },
);

Then(/^(\w+) cannot restore the note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  const response = await trashActionAs(world, who, title, "restore");
  expect(response.status).toBe(404);
});

Then(
  /^(\w+) sees the note "([^"]*)" when (?:she|he) filters for archived notes$/,
  async ({ world }, who: string, title: string) => {
    expect(titlesOf(await listPersonalAs(world, who, { archived: "true" }))).toContain(title);
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" in the notes of the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string) => {
    expect(titlesOf(await listFamilyAs(world, who, family))).toContain(title);
  },
);

Then(
  /^the note "([^"]*)" has the content "([^"]*)"$/,
  async ({ world }, title: string, content: string) => {
    const note = storedNoteOf(world, title);
    const response = await readNoteAs(world, note.ownerName, note, note.familyId);
    expect(response.status).toBe(200);
    expect(bodyOf<{ content: string }>(response).content).toBe(content);
  },
);

Then(/^the note "([^"]*)" is tagged "([^"]*)"$/, async ({ world }, title: string, tag: string) => {
  expect(await tagsOf(world, title)).toContain(tag);
});

Then(
  /^the note "([^"]*)" is not tagged "([^"]*)"$/,
  async ({ world }, title: string, tag: string) => {
    expect(await tagsOf(world, title)).not.toContain(tag);
  },
);

Then(/^the note "([^"]*)" has no tags$/, async ({ world }, title: string) => {
  expect(await tagsOf(world, title)).toEqual([]);
});

Then(/^the note "([^"]*)" is pinned$/, async ({ world }, title: string) => {
  const note = storedNoteOf(world, title);
  const response = await readNoteAs(world, note.ownerName, note, note.familyId);
  expect(bodyOf<{ pinned: boolean }>(response).pinned).toBe(true);
});

Then(
  /^the first note in (\w+)'s personal notes is "([^"]*)"$/,
  async ({ world }, who: string, title: string) => {
    expect((await listPersonalAs(world, who))[0]?.title).toBe(title);
  },
);

const checklistContent = (items: string[]): string =>
  items.map((item) => `- [ ] ${item}`).join("\n");

const checklistLinesOf = (content: string): string[] =>
  content.split("\n").filter((line) => /^\s*[-*+]\s+\[( |x|X)\]/.test(line));

const checklistLineOf = (content: string, item: string): string | undefined =>
  checklistLinesOf(content).find((line) => line.endsWith(`] ${item}`));

const isTicked = (content: string, item: string): boolean => {
  const line = checklistLineOf(content, item);
  expect(line, `${item} is not an item of the note`).toBeDefined();
  return /\[[xX]\]/.test(line ?? "");
};

const contentOf = async (world: ScenarioWorld, title: string): Promise<string> => {
  const note = storedNoteOf(world, title);
  const response = await readNoteAs(world, note.ownerName, note, note.familyId);
  expect(response.status, `${note.ownerName} cannot read ${title}`).toBe(200);
  return bodyOf<{ content: string }>(response).content;
};

const tickItemAs = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  item: string,
  checked: boolean,
): Promise<JsonResponse> => {
  const note = storedNoteOf(world, title);
  const lines = checklistLinesOf(await contentOf(world, title));
  const index = lines.findIndex((line) => line.endsWith(`] ${item}`));
  expect(index, `${item} is not an item of ${title}`).toBeGreaterThanOrEqual(0);
  const expectedVersion = await currentVersionAs(world, who, note);
  return recordResponse(
    world,
    await toggleNoteTodoAs(
      world.api,
      await sessionOf(world, who),
      note.id,
      index,
      { checked, expectedVersion },
      note.familyId,
    ),
  );
};

Given(
  /^(\w+) has a personal note "([^"]*)" with the checklist items "([^"]*)" and "([^"]*)"$/,
  async ({ world }, who: string, title: string, first: string, second: string) => {
    const response = await createFor(
      world,
      who,
      { scope: "personal", title, content: checklistContent([first, second]) },
      null,
    );
    storeCreated(world, title, who, null, response);
  },
);

Given(
  /^(\w+) has a note "([^"]*)" with the checklist items "([^"]*)" and "([^"]*)" in the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, first: string, second: string, family: string) => {
    const familyId = familyIdNamed(world, family);
    const response = await createFor(
      world,
      who,
      { scope: "family", title, content: checklistContent([first, second]) },
      familyId,
    );
    storeCreated(world, title, who, familyId, response);
  },
);

Given(
  /^(\w+) has ticked the item "([^"]*)" of the note "([^"]*)"$/,
  async ({ world }, who: string, item: string, title: string) => {
    const response = await tickItemAs(world, who, title, item, true);
    expect(response.status, `${who} could not tick ${item}`).toBe(200);
  },
);

When(
  /^(\w+) ticks the item "([^"]*)" in the Preview of the note "([^"]*)"$/,
  async ({ world }, who: string, item: string, title: string) => {
    const response = await tickItemAs(world, who, title, item, true);
    expect(response.status, `${who} could not tick ${item}`).toBe(200);
  },
);

When(
  /^(\w+) unticks the item "([^"]*)" in the Preview of the note "([^"]*)"$/,
  async ({ world }, who: string, item: string, title: string) => {
    const response = await tickItemAs(world, who, title, item, false);
    expect(response.status, `${who} could not untick ${item}`).toBe(200);
  },
);

When(/^(\w+) opens the notes to-do view$/, async ({ world }, who: string) => {
  notesOf(world).lastList = await listNotesAs(
    world.api,
    await sessionOf(world, who),
    { hasOpenTodos: "true" },
    notesOf(world).activeFamilies[who] ?? null,
  );
});

Then(
  /^(\w+) sees the note "([^"]*)" in the to-do view$/,
  async ({ world }, who: string, title: string) => {
    expect(titlesOf(await visibleListOf(world, who))).toContain(title);
  },
);

Then(
  /^(\w+) sees no note "([^"]*)" in the to-do view$/,
  async ({ world }, who: string, title: string) => {
    expect(titlesOf(await visibleListOf(world, who))).not.toContain(title);
  },
);

Then(
  /^the note "([^"]*)" shows (\d+) of (\d+) items done$/,
  ({ world }, title: string, done: string, total: string) => {
    const entry = (notesOf(world).lastList ?? []).find((candidate) => candidate.title === title);
    expect({
      done: (entry?.totalTodoCount ?? 0) - (entry?.openTodoCount ?? 0),
      total: entry?.totalTodoCount,
    }).toEqual({ done: Number(done), total: Number(total) });
  },
);

Then(
  /^the checklist item "([^"]*)" of the note "([^"]*)" is (ticked|not ticked)$/,
  async ({ world }, item: string, title: string, state: string) => {
    expect(isTicked(await contentOf(world, title), item)).toBe(state === "ticked");
  },
);

const searchQueryOf = (
  world: ScenarioWorld,
  text: string,
  folder?: string | null,
): Record<string, string> =>
  folder ? { q: text, folderId: notesOf(world).folders?.[folder]?.id ?? "" } : { q: text };

When(
  /^(\w+) searches (?:his|her) notes for "([^"]*)"(?: in the folder "([^"]*)")?$/,
  async ({ world }, who: string, text: string, folder: string | null | undefined) => {
    const query = searchQueryOf(world, text, folder);
    const response = await listNotesResponseAs(
      world.api,
      await sessionOf(world, who),
      query,
      notesOf(world).activeFamilies[who] ?? null,
    );
    const body = await response.text();
    expect(
      response.status(),
      `search ${JSON.stringify(query)} for ${who} returned ${response.status()}: ${body}`,
    ).toBe(200);
    notesOf(world).lastList = (JSON.parse(body) as { items: NoteListEntry[] }).items;
  },
);

Then(/^the search finds the note "([^"]*)"$/, ({ world }, title: string) => {
  expect(titlesOf(notesOf(world).lastList ?? [])).toContain(title);
});

Then(/^the search does not find the note "([^"]*)"$/, ({ world }, title: string) => {
  expect(titlesOf(notesOf(world).lastList ?? [])).not.toContain(title);
});

Then("the search finds no notes", ({ world }) => {
  expect(notesOf(world).lastList ?? []).toEqual([]);
});
