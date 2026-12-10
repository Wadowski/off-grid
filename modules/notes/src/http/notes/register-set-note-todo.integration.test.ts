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

describe("PUT /notes/:id/todo", { timeout: 60_000 }, () => {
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
      { scope: "personal", folderId: null, title: "Tax return", content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const call = (id: string, headers: Record<string, string>, payload?: object) =>
    app.inject({
      method: "PUT",
      url: `/notes/${id}/todo`,
      headers: payload === undefined ? headers : { ...headers, "content-type": "application/json" },
      payload,
    });

  it("answers 200 with the note marked as a to-do without an end date", async () => {
    const noteId = await personalNote();

    const response = await call(noteId, { "x-user-id": annaId }, {});

    expect(response.statusCode).toBe(200);
    expect(noteSchema.parse(response.json())).toMatchObject({
      id: noteId,
      todo: true,
      todoDueOn: null,
      version: 2,
    });
  });

  it("stores the end date as a calendar day", async () => {
    const noteId = await personalNote();

    const response = await call(noteId, { "x-user-id": annaId }, { dueOn: "2026-12-20" });

    expect(response.statusCode).toBe(200);
    expect(noteSchema.parse(response.json())).toMatchObject({
      todo: true,
      todoDueOn: "2026-12-20",
    });
  });

  it("answers 400 for an end date that is not a real day", async () => {
    const noteId = await personalNote();

    const response = await call(noteId, { "x-user-id": annaId }, { dueOn: "2026-02-30" });

    expect(response.statusCode).toBe(400);
  });

  it("answers 404 NOT_FOUND for a note the person cannot see", async () => {
    const noteId = await personalNote();

    const response = await call(noteId, { "x-user-id": benId }, {});

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 401 UNAUTHENTICATED without a signed-in person", async () => {
    const noteId = await personalNote();

    const response = await call(noteId, {}, {});

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
