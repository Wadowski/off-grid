// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteMentionableListSchema } from "@offgrid/contracts";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { seedNoteShare } from "../../../test/seed-note-share.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNote } from "../../application/notes/create-note.js";

describe("GET /notes/:id/mentionables", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const benId = randomUUID();
  const eliId = randomUUID();

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedUserDirectory(db.admin, annaId, "Anna");
    await seedUserDirectory(db.admin, benId, "Ben");
    await seedUserDirectory(db.admin, eliId, "Eli");
    app = await createNotesTestApp(db);
  });

  afterEach(async () => {
    await app.close();
  });

  const personalNote = async (): Promise<string> => {
    const outcome = await createNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Plan", content: "Hi", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const list = (id: string, headers: Record<string, string>) =>
    app.inject({ method: "GET", url: `/notes/${id}/mentionables`, headers });

  it("answers 200 with the names and ids of the people who can be mentioned", async () => {
    const noteId = await personalNote();
    await seedNoteShare(db.admin, noteId, benId, annaId, "view");

    const response = await list(noteId, { "x-user-id": annaId });

    expect(response.statusCode).toBe(200);
    expect(noteMentionableListSchema.parse(response.json())).toEqual({
      users: [{ userId: benId, displayName: "Ben" }],
    });
  });

  it("answers 400 VALIDATION_FAILED for an id that is not a note id", async () => {
    const response = await list("not-an-id", { "x-user-id": annaId });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 404 NOT_FOUND for a note the person cannot see", async () => {
    const noteId = await personalNote();

    const response = await list(noteId, { "x-user-id": eliId });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 403 for a view-only sharee", async () => {
    const noteId = await personalNote();
    await seedNoteShare(db.admin, noteId, benId, annaId, "view");

    const response = await list(noteId, { "x-user-id": benId });

    expect(response.statusCode).toBe(403);
  });

  it("answers 401 UNAUTHENTICATED without a signed-in person", async () => {
    const noteId = await personalNote();

    const response = await list(noteId, {});

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
