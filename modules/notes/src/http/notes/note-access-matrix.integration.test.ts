// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type {
  AccessMatrixLevel,
  AccessMatrixNoteKind,
  AccessMatrixRoute,
  AccessMatrixRow,
  NotesTestDatabase,
} from "../../../test/types.js";
import { createNote } from "../../application/notes/create-note.js";
import { shareNote } from "../../application/shares/share-note.js";
import type { NotesActor } from "../../types.js";

const ALL_READ: Record<AccessMatrixLevel, number> = {
  owner: 200,
  member: 200,
  view: 200,
  edit: 200,
  stranger: 404,
};
const CONTENT: Record<AccessMatrixLevel, number> = {
  owner: 200,
  member: 200,
  view: 403,
  edit: 200,
  stranger: 404,
};
const ORGANIZE: Record<AccessMatrixLevel, number> = {
  owner: 200,
  member: 200,
  view: 403,
  edit: 403,
  stranger: 404,
};
const SHARE_WRITE: Record<AccessMatrixLevel, number> = {
  owner: 201,
  member: 201,
  view: 403,
  edit: 403,
  stranger: 404,
};
const SHARE_CHANGE: Record<AccessMatrixLevel, number> = {
  owner: 200,
  member: 403,
  view: 403,
  edit: 403,
  stranger: 404,
};
const SHARE_REMOVE: Record<AccessMatrixLevel, number> = {
  owner: 204,
  member: 403,
  view: 403,
  edit: 403,
  stranger: 404,
};
const TRASHED_RESTORE: Record<AccessMatrixLevel, number> = {
  owner: 200,
  member: 200,
  view: 404,
  edit: 404,
  stranger: 404,
};
const TRASHED_PURGE: Record<AccessMatrixLevel, number> = {
  owner: 204,
  member: 204,
  view: 404,
  edit: 404,
  stranger: 404,
};
const LEAVE: Record<AccessMatrixLevel, number> = {
  owner: 404,
  member: 404,
  view: 204,
  edit: 204,
  stranger: 404,
};

describe("note access matrix", { timeout: 120_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const danId = randomUUID();
  const eveId = randomUUID();
  const familyId = randomUUID();
  let personalNoteId = "";
  let familyNoteId = "";

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedUserDirectory(db.admin, annaId, "Anna");
    await seedUserDirectory(db.admin, benId, "Ben");
    await seedUserDirectory(db.admin, caraId, "Cara");
    await seedUserDirectory(db.admin, danId, "Dan");
    await seedUserDirectory(db.admin, eveId, "Eve");
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
    app = await createNotesTestApp(db);
    personalNoteId = await seedPersonalNote();
    familyNoteId = await seedFamilyNote();
    await shareWithSharees(personalNoteId, { userId: annaId, familyId: null });
    await shareWithSharees(familyNoteId, { userId: annaId, familyId });
  });

  const seedPersonalNote = async (): Promise<string> => {
    const outcome = await createNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      {
        scope: "personal",
        folderId: null,
        title: "Gift ideas",
        content: "Wooden spoon\n- [ ] Passport",
        color: null,
      },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed personal note was not created");
    }
    return outcome.value.id;
  };

  const seedFamilyNote = async (): Promise<string> => {
    const outcome = await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      {
        scope: "family",
        folderId: null,
        title: "Weekly menu",
        content: "Pasta\n- [ ] Pasta",
        color: null,
      },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed family note was not created");
    }
    return outcome.value.id;
  };

  const shareWithSharees = async (noteId: string, actor: NotesActor): Promise<void> => {
    await shareNote(db.db, actor, noteId, { sharedWithUserId: caraId, accessType: "view" });
    await shareNote(db.db, actor, noteId, { sharedWithUserId: danId, accessType: "edit" });
  };

  const rows: AccessMatrixRow[] = [
    { level: "owner", noteKind: "personal", actorId: annaId },
    { level: "member", noteKind: "family", actorId: benId },
    { level: "view", noteKind: "personal", actorId: caraId },
    { level: "view", noteKind: "family", actorId: caraId },
    { level: "edit", noteKind: "personal", actorId: danId },
    { level: "edit", noteKind: "family", actorId: danId },
    { level: "stranger", noteKind: "personal", actorId: eveId },
    { level: "stranger", noteKind: "family", actorId: eveId },
  ];

  const otherSharee = (actorId: string): string => (actorId === caraId ? danId : caraId);

  const matrix: AccessMatrixRoute[] = [
    {
      name: "reads the note",
      expected: ALL_READ,
      attempt: (noteId) => ({ method: "GET", url: `/notes/${noteId}` }),
    },
    {
      name: "lists the note's shares",
      expected: ALL_READ,
      attempt: (noteId) => ({ method: "GET", url: `/notes/${noteId}/shares` }),
    },
    {
      name: "lists mentionable people",
      expected: CONTENT,
      attempt: (noteId) => ({ method: "GET", url: `/notes/${noteId}/mentionables` }),
    },
    {
      name: "saves title and content",
      expected: CONTENT,
      attempt: (noteId, _actorId, expectedVersion) => ({
        method: "PATCH",
        url: `/notes/${noteId}`,
        payload: { expectedVersion, title: "Renamed" },
      }),
    },
    {
      name: "ticks a checklist item",
      expected: CONTENT,
      attempt: (noteId, _actorId, expectedVersion) => ({
        method: "PUT",
        url: `/notes/${noteId}/todos/0`,
        payload: { checked: true, expectedVersion },
      }),
    },
    {
      name: "pins the note",
      expected: ORGANIZE,
      attempt: (noteId) => ({ method: "PUT", url: `/notes/${noteId}/pin` }),
    },
    {
      name: "unpins the note",
      expected: ORGANIZE,
      attempt: (noteId) => ({ method: "DELETE", url: `/notes/${noteId}/pin` }),
    },
    {
      name: "marks the note as a to-do with an end date",
      expected: ORGANIZE,
      attempt: (noteId) => ({
        method: "PUT",
        url: `/notes/${noteId}/todo`,
        payload: { dueOn: "2026-12-20" },
      }),
    },
    {
      name: "removes the to-do flag from the note",
      expected: ORGANIZE,
      attempt: (noteId) => ({ method: "DELETE", url: `/notes/${noteId}/todo` }),
    },
    {
      name: "archives the note",
      expected: ORGANIZE,
      attempt: (noteId) => ({ method: "PUT", url: `/notes/${noteId}/archive` }),
    },
    {
      name: "unarchives the note",
      expected: ORGANIZE,
      attempt: (noteId) => ({ method: "DELETE", url: `/notes/${noteId}/archive` }),
    },
    {
      name: "moves the note",
      expected: ORGANIZE,
      attempt: (noteId) => ({
        method: "POST",
        url: `/notes/${noteId}/move`,
        payload: { folderId: null },
      }),
    },
    {
      name: "moves the note to the trash",
      expected: ORGANIZE,
      attempt: (noteId) => ({ method: "POST", url: `/notes/${noteId}/trash` }),
    },
    {
      name: "restores a trashed note",
      trashed: true,
      expected: TRASHED_RESTORE,
      attempt: (noteId) => ({ method: "POST", url: `/notes/${noteId}/restore` }),
    },
    {
      name: "deletes a trashed note for good",
      trashed: true,
      expected: TRASHED_PURGE,
      attempt: (noteId) => ({ method: "DELETE", url: `/notes/${noteId}` }),
    },
    {
      name: "shares the note with a new person",
      expected: SHARE_WRITE,
      attempt: (noteId) => ({
        method: "POST",
        url: `/notes/${noteId}/shares`,
        payload: { sharedWithUserId: eveId, accessType: "view" },
      }),
    },
    {
      name: "changes the level of the share of Cara",
      expected: SHARE_CHANGE,
      attempt: (noteId) => ({
        method: "PATCH",
        url: `/notes/${noteId}/shares/${caraId}`,
        payload: { accessType: "edit" },
      }),
    },
    {
      name: "removes the share of another person",
      expected: SHARE_REMOVE,
      attempt: (noteId, actorId) => ({
        method: "DELETE",
        url: `/notes/${noteId}/shares/${otherSharee(actorId)}`,
      }),
    },
    {
      name: "removes its own share",
      expected: LEAVE,
      attempt: (noteId, actorId) => ({
        method: "DELETE",
        url: `/notes/${noteId}/shares/${actorId}`,
      }),
    },
  ];

  const cases = matrix.flatMap((route) =>
    rows.map((row) => ({
      title: `${route.name} as ${row.level} on a ${row.noteKind} note`,
      route,
      row,
    })),
  );

  const noteIdOf = (noteKind: AccessMatrixNoteKind): string =>
    noteKind === "personal" ? personalNoteId : familyNoteId;

  const headersOf = (row: AccessMatrixRow): Record<string, string> =>
    row.level === "member"
      ? { "x-user-id": row.actorId, "x-family-id": familyId }
      : { "x-user-id": row.actorId };

  const versionOf = async (noteId: string): Promise<number> => {
    const result = await db.admin.query<{ version: number }>(
      "SELECT version FROM notes.note WHERE note_id = $1",
      [noteId],
    );
    return result.rows[0]?.version ?? 1;
  };

  const trashAsOwner = async (noteId: string): Promise<void> => {
    await app.inject({
      method: "POST",
      url: `/notes/${noteId}/trash`,
      headers: { "x-user-id": annaId, "x-family-id": familyId },
    });
  };

  it.each(cases)("$title", async ({ route, row }) => {
    const noteId = noteIdOf(row.noteKind);
    if (route.trashed === true) {
      await trashAsOwner(noteId);
    }
    const attempt = route.attempt(noteId, row.actorId, await versionOf(noteId));

    const response = await app.inject({
      method: attempt.method,
      url: attempt.url,
      headers: headersOf(row),
      payload: attempt.payload,
    });

    expect(response.statusCode, `${route.name} as ${row.level}`).toBe(route.expected[row.level]);
  });
});
