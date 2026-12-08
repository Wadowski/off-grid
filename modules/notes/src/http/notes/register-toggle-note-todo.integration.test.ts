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

describe("PUT /notes/:id/todos/:index", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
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
        title: "Packing",
        content: "- [ ] Passport\n- [ ] Charger",
        color: null,
      },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const toggle = (
    id: string,
    index: string | number,
    payload: unknown,
    headers: Record<string, string> = { "x-user-id": annaId },
  ) =>
    app.inject({
      method: "PUT",
      url: `/notes/${id}/todos/${index}`,
      headers,
      payload: payload as Record<string, unknown>,
    });

  it("answers 200 with the note, the counts and the next version", async () => {
    const noteId = await personalNote();

    const response = await toggle(noteId, 0, { checked: true, expectedVersion: 1 });

    expect(response.statusCode).toBe(200);
    expect(noteSchema.parse(response.json())).toMatchObject({
      version: 2,
      content: "- [x] Passport\n- [ ] Charger",
      openTodoCount: 1,
      totalTodoCount: 2,
    });
  });

  it("answers 409 VERSION_CONFLICT with the current version for a stale expectedVersion", async () => {
    const noteId = await personalNote();
    await toggle(noteId, 0, { checked: true, expectedVersion: 1 });

    const response = await toggle(noteId, 1, { checked: true, expectedVersion: 1 });

    expect(response.statusCode).toBe(409);
    expect(noteVersionConflictSchema.parse(response.json())).toMatchObject({
      code: "VERSION_CONFLICT",
      currentVersion: 2,
    });
  });

  it("answers 404 for an index past the last item", async () => {
    const noteId = await personalNote();

    const response = await toggle(noteId, 5, { checked: true, expectedVersion: 1 });

    expect(response.statusCode).toBe(404);
  });

  it("answers 404 for a note that the caller cannot see", async () => {
    const noteId = await personalNote();

    const response = await toggle(
      noteId,
      0,
      { checked: true, expectedVersion: 1 },
      {
        "x-user-id": caraId,
      },
    );

    expect(response.statusCode).toBe(404);
  });

  it("answers 403 for a person with view access", async () => {
    const noteId = await personalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );

    const response = await toggle(
      noteId,
      0,
      { checked: true, expectedVersion: 1 },
      {
        "x-user-id": caraId,
      },
    );

    expect(response.statusCode).toBe(403);
  });

  it("answers 401 UNAUTHENTICATED without a signed-in person", async () => {
    const noteId = await personalNote();

    const response = await toggle(noteId, 0, { checked: true, expectedVersion: 1 }, {});

    expect(response.statusCode).toBe(401);
  });

  it("answers 400 VALIDATION_FAILED for a negative or fractional index", async () => {
    const noteId = await personalNote();

    expect((await toggle(noteId, -1, { checked: true, expectedVersion: 1 })).statusCode).toBe(400);
    expect((await toggle(noteId, "1.5", { checked: true, expectedVersion: 1 })).statusCode).toBe(
      400,
    );
  });

  it("answers 400 VALIDATION_FAILED for a body with an unknown key", async () => {
    const noteId = await personalNote();

    const response = await toggle(noteId, 0, {
      checked: true,
      expectedVersion: 1,
      content: "changed",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });
});
