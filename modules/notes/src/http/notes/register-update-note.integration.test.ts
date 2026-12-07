// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteSchema, noteVersionConflictSchema } from "@offgrid/contracts";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "../../application/notes/create-note.js";

describe("PATCH /notes/:id", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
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

  const patch = (
    id: string,
    payload: unknown,
    headers: Record<string, string> = { "x-user-id": annaId },
  ) =>
    app.inject({
      method: "PATCH",
      url: `/notes/${id}`,
      headers,
      payload: payload as Record<string, unknown>,
    });

  it("answers 200 with the saved note at the next version", async () => {
    const noteId = await personalNote();

    const response = await patch(noteId, {
      expectedVersion: 1,
      content: "Wooden spoon and a scarf #gifts",
    });

    expect(response.statusCode).toBe(200);
    expect(noteSchema.parse(response.json())).toMatchObject({ version: 2, tags: ["gifts"] });
  });

  it("answers 409 VERSION_CONFLICT with the current version and no text of the note", async () => {
    const noteId = await personalNote();
    await patch(noteId, { expectedVersion: 1, content: "Wooden spoon and a scarf" });

    const response = await patch(noteId, {
      expectedVersion: 1,
      title: "Changed title",
      content: "lamp",
    });

    expect(response.statusCode).toBe(409);
    const body = noteVersionConflictSchema.parse(response.json());
    expect(body).toEqual({
      code: "VERSION_CONFLICT",
      message: "The note was changed in the meantime.",
      currentVersion: 2,
    });
    expect(JSON.stringify(body)).not.toContain("Changed title");
    expect(JSON.stringify(body)).not.toContain("lamp");
  });

  it("answers 400 VALIDATION_FAILED when no field is set", async () => {
    const noteId = await personalNote();

    const response = await patch(noteId, { expectedVersion: 1 });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 404 NOT_FOUND for a note the person cannot see", async () => {
    const noteId = await personalNote();

    const response = await patch(
      noteId,
      { expectedVersion: 1, content: "x" },
      { "x-user-id": benId },
    );

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 403 ACCESS_DENIED for a person with view access", async () => {
    const noteId = await personalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );

    const response = await patch(
      noteId,
      { expectedVersion: 1, content: "x" },
      { "x-user-id": caraId },
    );

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: "ACCESS_DENIED" });
  });

  it("answers 401 UNAUTHENTICATED without a signed-in person", async () => {
    const noteId = await personalNote();

    const response = await patch(noteId, { expectedVersion: 1, content: "x" }, {});

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
