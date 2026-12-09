// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import { bearer } from "../support/family-sessions.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import {
  createNoteFolderAs,
  listNoteFoldersAs,
  moveNoteAs,
  moveNoteFolderAs,
} from "../support/factories/note-folders.js";
import { createNoteAs, getNoteAs, listNotesAs } from "../support/factories/notes.js";
import type { NotesWorld, StoredFolder, StoredNote } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";

const { Given, When, Then } = createBdd(test);

const DEEPEST_FOLDER = "deepest";
const LEVEL_COUNT = 5;

const notesOf = (world: ScenarioWorld): NotesWorld => {
  world.notes ??= { notes: {}, viewedVersions: {}, activeFamilies: {} };
  world.notes.folders ??= {};
  world.notes.contents ??= {};
  return world.notes;
};

const folderKey = (parentTitle: string | null, title: string): string =>
  parentTitle === null ? title : `${parentTitle}/${title}`;

const storedFolderOf = (world: ScenarioWorld, key: string): StoredFolder => {
  const folder = notesOf(world).folders?.[key];
  if (folder === undefined) {
    throw new Error(`The note folder ${key} was not set up in this scenario.`);
  }
  return folder;
};

const writerSessionOf = (world: ScenarioWorld, who: string) =>
  who === "Anna" && world.people?.anna === undefined && world.ownAccount !== undefined
    ? ownSessionOf(world)
    : sessionOf(world, who);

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

const createPersonalFolder = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  parentKey: string | null,
): Promise<JsonResponse> => {
  const parent = parentKey === null ? null : storedFolderOf(world, parentKey).id;
  return recordResponse(
    world,
    await createNoteFolderAs(world.api, await sessionOf(world, who), {
      scope: "personal",
      parentId: parent,
      name: title,
    }),
  );
};

const storeFolder = (
  world: ScenarioWorld,
  key: string,
  ownerName: string,
  familyId: string | null,
  response: JsonResponse,
): void => {
  expect(response.status, `${ownerName} could not create the folder ${key}`).toBe(201);
  notesOf(world).folders = {
    ...notesOf(world).folders,
    [key]: { id: bodyOf<{ id: string }>(response).id, ownerName, familyId },
  };
};

const setUpPersonalFolder = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  parentKey: string | null,
): Promise<void> => {
  const response = await createPersonalFolder(world, who, title, parentKey);
  storeFolder(world, folderKey(parentKey, title), who, null, response);
};

const familyHeaderOf = (world: ScenarioWorld, family: string): string =>
  familyIdNamed(world, family);

const listFamilyFoldersAs = async (
  world: ScenarioWorld,
  who: string,
  family: string,
): Promise<{ id: string; name: string; parentId: string | null }[]> =>
  listNoteFoldersAs(world.api, await sessionOf(world, who), familyHeaderOf(world, family));

const listPersonalFoldersAs = async (world: ScenarioWorld, who: string) =>
  listNoteFoldersAs(world.api, await sessionOf(world, who));

const contentOfNoteAs = async (
  world: ScenarioWorld,
  who: string,
  noteId: string,
  familyId: string | null,
): Promise<{ content: string; folderId: string | null; tags: string[] }> => {
  const response = await getNoteAs(world.api, await sessionOf(world, who), noteId, familyId);
  expect(response.status, `${who} cannot read the note`).toBe(200);
  return bodyOf<{ content: string; folderId: string | null; tags: string[] }>(response);
};

const findByTitle = <T extends { title: string }>(items: T[], title: string): T | undefined =>
  items.find((item) => item.title === title);

const noteListedAs = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  familyId: string | null,
): Promise<{ id: string; title: string } | undefined> => {
  const items = await listNotesAs(
    world.api,
    await sessionOf(world, who),
    { scope: familyId ? "family" : "personal" },
    familyId,
  );
  return findByTitle(items, title);
};

const updateMovedNote = (world: ScenarioWorld, title: string, response: JsonResponse): void => {
  const moved = bodyOf<{ note: { id: string; ownerFamilyId: string | null } }>(response).note;
  notesOf(world).notes[title] = {
    id: moved.id,
    title,
    ownerName: storedNoteOf(world, title).ownerName,
    familyId: moved.ownerFamilyId,
  };
};

const updateMovedFolder = (world: ScenarioWorld, key: string, response: JsonResponse): void => {
  const moved = bodyOf<{ folder: { id: string; ownerFamilyId: string | null } }>(response).folder;
  notesOf(world).folders = {
    ...notesOf(world).folders,
    [key]: {
      id: moved.id,
      ownerName: storedFolderOf(world, key).ownerName,
      familyId: moved.ownerFamilyId,
    },
  };
};

const moveNoteAsWithContent = async (
  world: ScenarioWorld,
  who: string,
  title: string,
  data: Record<string, unknown>,
  familyId: string | null,
): Promise<JsonResponse> => {
  const note = storedNoteOf(world, title);
  const before = await contentOfNoteAs(world, who, note.id, note.familyId);
  notesOf(world).contents = { ...notesOf(world).contents, [title]: before.content };
  const response = await moveNoteAs(
    world.api,
    await sessionOf(world, who),
    note.id,
    data,
    familyId,
  );
  notesOf(world).lastMove = response;
  recordResponse(world, response);
  return response;
};

const caraFamilyIdOf = async (world: ScenarioWorld): Promise<string> => {
  const response = await world.api.get("/api/families", {
    headers: bearer(await sessionOf(world, "Cara")),
    failOnStatusCode: false,
  });
  expect(response.status(), "Cara could not list her families").toBe(200);
  const { families } = (await response.json()) as { families: { id: string }[] };
  const family = families[0];
  if (family === undefined) {
    throw new Error("Cara has no family to move a note to.");
  }
  return family.id;
};

Given(
  /^(\w+) has a personal note folder "([^"]*)"$/,
  async ({ world }, who: string, title: string) => {
    await setUpPersonalFolder(world, who, title, null);
  },
);

Given(
  /^(\w+) has personal note folders nested five levels deep$/,
  async ({ world }, who: string) => {
    let parentKey: string | null = null;
    for (let level = 1; level <= LEVEL_COUNT; level += 1) {
      const title = `Level ${level}`;
      await setUpPersonalFolder(world, who, title, parentKey);
      parentKey = folderKey(parentKey, title);
    }
    const deepest = storedFolderOf(world, parentKey ?? "");
    notesOf(world).folders = { ...notesOf(world).folders, [DEEPEST_FOLDER]: deepest };
  },
);

Given(
  /^(\w+) has a personal note "([^"]*)"(?: with the content "([^"]*)")? in the folder "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string | undefined, folder: string) => {
    const response = recordResponse(
      world,
      await createNoteAs(world.api, await writerSessionOf(world, who), {
        scope: "personal",
        folderId: storedFolderOf(world, folder).id,
        title,
        content: content ?? "",
      }),
    );
    expect(response.status, `${who} could not create ${title}`).toBe(201);
    notesOf(world).notes[title] = {
      id: bodyOf<{ id: string }>(response).id,
      title,
      ownerName: who,
      familyId: null,
    };
  },
);

When(
  /^(\w+) creates a personal note folder "([^"]*)"$/,
  async ({ world }, who: string, title: string) => {
    await setUpPersonalFolder(world, who, title, null);
  },
);

When(
  /^(\w+) tries to create a personal note folder "([^"]*)"$/,
  async ({ world }, who: string, title: string) => {
    await createPersonalFolder(world, who, title, null);
  },
);

When(
  /^(\w+) creates a note folder "([^"]*)" inside "([^"]*)"$/,
  async ({ world }, who: string, title: string, parent: string) => {
    await setUpPersonalFolder(world, who, title, parent);
  },
);

When(
  /^(\w+) creates a note folder "([^"]*)" in the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string) => {
    const response = recordResponse(
      world,
      await createNoteFolderAs(
        world.api,
        await sessionOf(world, who),
        { scope: "family", parentId: null, name: title },
        familyHeaderOf(world, family),
      ),
    );
    storeFolder(world, title, who, familyIdNamed(world, family), response);
  },
);

When(
  /^(\w+) tries to create a note folder inside the deepest folder$/,
  async ({ world }, who: string) => {
    recordResponse(
      world,
      await createNoteFolderAs(world.api, await sessionOf(world, who), {
        scope: "personal",
        parentId: storedFolderOf(world, DEEPEST_FOLDER).id,
        name: "Too deep",
      }),
    );
  },
);

When(
  /^(\w+) moves the note "([^"]*)" into the folder "([^"]*)"$/,
  async ({ world }, who: string, title: string, folder: string) => {
    await moveNoteAsWithContent(
      world,
      who,
      title,
      {
        folderId: storedFolderOf(world, folder).id,
      },
      null,
    );
  },
);

When(
  /^(\w+) moves the note "([^"]*)" out of its folder$/,
  async ({ world }, who: string, title: string) => {
    await moveNoteAsWithContent(world, who, title, { folderId: null }, null);
  },
);

When(
  /^(\w+) moves the note "([^"]*)" to her personal notes$/,
  async ({ world }, who: string, title: string) => {
    const note = storedNoteOf(world, title);
    const response = await moveNoteAsWithContent(
      world,
      who,
      title,
      { scope: "personal", folderId: null },
      note.familyId,
    );
    if (response.status === 200) {
      updateMovedNote(world, title, response);
    }
  },
);

When(
  /^(\w+) moves the note "([^"]*)" to the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string) => {
    const response = await moveNoteAsWithContent(
      world,
      who,
      title,
      { scope: "family", folderId: null },
      familyHeaderOf(world, family),
    );
    if (response.status === 200) {
      updateMovedNote(world, title, response);
    }
  },
);

When(
  /^(\w+) tries to move the note "([^"]*)" to the family of Cara$/,
  async ({ world }, who: string, title: string) => {
    await moveNoteAsWithContent(
      world,
      who,
      title,
      { scope: "family", folderId: null },
      await caraFamilyIdOf(world),
    );
  },
);

When(
  /^(\w+) moves the note folder "([^"]*)" to the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string) => {
    const key = folderKey(null, title);
    const folder = storedFolderOf(world, key);
    const response = recordResponse(
      world,
      await moveNoteFolderAs(
        world.api,
        await sessionOf(world, who),
        folder.id,
        { scope: "family", parentId: null },
        familyHeaderOf(world, family),
      ),
    );
    if (response.status === 200) {
      updateMovedFolder(world, key, response);
    }
  },
);

Then(
  /^(\w+) sees the personal note folder "([^"]*)"$/,
  async ({ world }, who: string, title: string) => {
    const folders = await listPersonalFoldersAs(world, who);
    expect(folders.map((folder) => folder.id)).toContain(storedFolderOf(world, title).id);
  },
);

Then(
  /^(\w+) sees the note folder "([^"]*)" inside "([^"]*)"$/,
  async ({ world }, who: string, title: string, parent: string) => {
    const folders = await listPersonalFoldersAs(world, who);
    const folder = folders.find(
      (item) => item.id === storedFolderOf(world, folderKey(parent, title)).id,
    );
    expect(folder?.parentId).toBe(storedFolderOf(world, parent).id);
  },
);

Then(
  /^(\w+) sees the note folder "([^"]*)" in the notes of the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string) => {
    const folders = await listFamilyFoldersAs(world, who, family);
    expect(folders.map((folder) => folder.id)).toContain(storedFolderOf(world, title).id);
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" in the folder "([^"]*)"$/,
  async ({ world }, who: string, title: string, folder: string) => {
    const note = storedNoteOf(world, title);
    const current = await contentOfNoteAs(world, who, note.id, note.familyId);
    expect(current.folderId).toBe(storedFolderOf(world, folder).id);
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" with no folder$/,
  async ({ world }, who: string, title: string) => {
    const note = storedNoteOf(world, title);
    const current = await contentOfNoteAs(world, who, note.id, note.familyId);
    expect(current.folderId).toBeNull();
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" with the content "([^"]*)" in her personal notes$/,
  async ({ world }, who: string, title: string, content: string) => {
    const listed = await noteListedAs(world, who, title, null);
    expect(listed, `${title} is not in the personal notes`).toBeDefined();
    const current = await contentOfNoteAs(world, who, listed?.id ?? "", null);
    expect(current.content).toBe(content);
  },
);

Then(/^(\w+) sees no personal note "([^"]*)"$/, async ({ world }, who: string, title: string) => {
  expect(await noteListedAs(world, who, title, null)).toBeUndefined();
});

Then(
  /^(\w+) sees the note "([^"]*)" with the content "([^"]*)" in the notes of the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, content: string, family: string) => {
    const listed = await noteListedAs(world, who, title, familyIdNamed(world, family));
    expect(listed, `${title} is not in the family notes`).toBeDefined();
    const current = await contentOfNoteAs(
      world,
      who,
      listed?.id ?? "",
      familyIdNamed(world, family),
    );
    expect(current.content).toBe(content);
  },
);

Then(
  /^(\w+) sees no note "([^"]*)" in the notes of the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, family: string) => {
    expect(await noteListedAs(world, who, title, familyIdNamed(world, family))).toBeUndefined();
  },
);

Then(
  /^(\w+) sees the note "([^"]*)" in the folder "([^"]*)" in the notes of the family "([^"]*)"$/,
  async ({ world }, who: string, title: string, folder: string, family: string) => {
    const familyId = familyIdNamed(world, family);
    const listed = await noteListedAs(world, who, title, familyId);
    expect(listed, `${title} is not in the family notes`).toBeDefined();
    const folders = await listFamilyFoldersAs(world, who, family);
    const target = folders.find((item) => item.name === folder);
    const current = await contentOfNoteAs(world, who, listed?.id ?? "", familyId);
    expect(current.folderId).toBe(target?.id);
  },
);

Then(
  /^the note "([^"]*)" in the family "([^"]*)" is tagged "([^"]*)"$/,
  async ({ world }, title: string, family: string, tag: string) => {
    const familyId = familyIdNamed(world, family);
    const who = storedNoteOf(world, title).ownerName;
    const listed = await noteListedAs(world, who, title, familyId);
    expect(listed, `${title} is not in the family notes`).toBeDefined();
    const current = await contentOfNoteAs(world, who, listed?.id ?? "", familyId);
    expect(current.tags).toContain(tag);
  },
);

Then(/^the note "([^"]*)" keeps its content$/, async ({ world }, title: string) => {
  const note = storedNoteOf(world, title);
  const current = await contentOfNoteAs(world, note.ownerName, note.id, note.familyId);
  expect(current.content).toBe(notesOf(world).contents?.[title]);
});

Then(/^(?:\w+) is told the note was moved to another owner$/, ({ world }) => {
  const response = notesOf(world).lastMove;
  expect(response?.status).toBe(200);
  expect(
    bodyOf<{ crossOwnerNotice: boolean }>(response ?? { status: 0, body: undefined })
      .crossOwnerNotice,
  ).toBe(true);
});

Then(/^(?:\w+) is told a note folder with this name already exists$/, ({ world }) => {
  expect(world.response?.status).toBe(409);
  expect(bodyOf<{ code?: string }>(world.response ?? { status: 0, body: undefined }).code).toBe(
    "NAME_TAKEN",
  );
});

Then(/^(?:\w+) is told the folders are nested too deep$/, ({ world }) => {
  expect(world.response?.status).toBe(400);
  expect(
    bodyOf<{ message?: string }>(world.response ?? { status: 0, body: undefined }).message,
  ).toBe("Folders are nested too deep.");
});

Then(/^(?:\w+) is told she is not allowed to move the note$/, ({ world }) => {
  expect(world.response?.status).toBe(403);
});
