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
import { trashNote } from "../../application/notes/trash-note.js";

describe("POST /notes/:id/restore", { timeout: 60_000 }, () => {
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

  const trashedPersonalNote = async (): Promise<string> => {
    const created = await createNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Gift ideas", content: "", color: null },
    );
    if (created.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    await trashNote(db.db, { userId: annaId, familyId: null }, created.value.id);
    return created.value.id;
  };

  const call = (id: string, headers: Record<string, string>) =>
    app.inject({ method: "POST", url: `/notes/${id}/restore`, headers });

  it("answers 200 with the restored note", async () => {
    const noteId = await trashedPersonalNote();

    const response = await call(noteId, { "x-user-id": annaId });

    expect(response.statusCode).toBe(200);
    expect(noteSchema.parse(response.json())).toMatchObject({ id: noteId, deletedAt: null });
  });

  it("answers 404 NOT_FOUND for a note that is not in the trash", async () => {
    const trashed = await trashedPersonalNote();
    await call(trashed, { "x-user-id": annaId });

    const response = await call(trashed, { "x-user-id": annaId });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 404 NOT_FOUND for a person who cannot see the trashed note", async () => {
    const noteId = await trashedPersonalNote();

    const response = await call(noteId, { "x-user-id": benId });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 400 VALIDATION_FAILED for a bad note id", async () => {
    const response = await call("not-a-uuid", { "x-user-id": annaId });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 401 UNAUTHENTICATED without a signed-in person", async () => {
    const noteId = await trashedPersonalNote();

    const response = await call(noteId, {});

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
