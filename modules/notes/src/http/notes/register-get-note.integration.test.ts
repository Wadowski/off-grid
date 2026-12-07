// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteSchema } from "@offgrid/contracts";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNote } from "../../application/notes/create-note.js";

describe("GET /notes/:id", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const benId = randomUUID();

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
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
      {
        scope: "personal",
        folderId: null,
        title: "Gift ideas",
        content: "Wooden spoon",
        color: null,
      },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const get = (id: string, headers: Record<string, string>) =>
    app.inject({ method: "GET", url: `/notes/${id}`, headers });

  it("answers 200 with the note and its content for its owner", async () => {
    const noteId = await personalNote();

    const response = await get(noteId, { "x-user-id": annaId });

    expect(response.statusCode).toBe(200);
    expect(noteSchema.parse(response.json())).toMatchObject({
      id: noteId,
      content: "Wooden spoon",
      access: "manage",
      openTodoCount: 0,
    });
  });

  it("answers 400 VALIDATION_FAILED for an id that is not a note id", async () => {
    const response = await get("not-an-id", { "x-user-id": annaId });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 404 NOT_FOUND, not 403, for a note the person cannot see", async () => {
    const noteId = await personalNote();

    const response = await get(noteId, { "x-user-id": benId });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 401 UNAUTHENTICATED without a signed-in person", async () => {
    const noteId = await personalNote();

    const response = await get(noteId, {});

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
