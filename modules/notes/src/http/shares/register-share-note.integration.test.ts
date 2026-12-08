// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { seedNote } from "../../../test/seed-personal-note.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { shareNote } from "../../application/shares/share-note.js";
import { noteShareSchema } from "@offgrid/contracts";

describe("POST /notes/:id/shares", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();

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
    app = await createNotesTestApp(db);
  });

  afterEach(async () => {
    await app.close();
  });

  const annaNote = () =>
    seedNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
    );

  const annaShares = async (noteId: string, userId: string, accessType: "view" | "edit" = "view") =>
    shareNote(db.db, { userId: annaId, familyId: null }, noteId, {
      sharedWithUserId: userId,
      accessType,
    });

  const call = (id: string, headers: Record<string, string>, payload: unknown) =>
    app.inject({ method: "POST", url: `/notes/${id}/shares`, headers, payload: payload as object });

  it("answers 201 with the share and 200 for the same level again", async () => {
    const noteId = await annaNote();
    const payload = { sharedWithUserId: benId, accessType: "view" };

    const created = await call(noteId, { "x-user-id": annaId }, payload);
    const repeated = await call(noteId, { "x-user-id": annaId }, payload);

    expect(created.statusCode).toBe(201);
    expect(noteShareSchema.parse(created.json())).toMatchObject({ sharedWithDisplayName: "Ben" });
    expect(repeated.statusCode).toBe(200);
  });

  it("answers 400 with one fixed message for every refused target", async () => {
    const noteId = await annaNote();

    const responses = await Promise.all(
      [annaId, randomUUID()].map((sharedWithUserId) =>
        call(noteId, { "x-user-id": annaId }, { sharedWithUserId, accessType: "view" }),
      ),
    );

    expect(responses.map((response) => response.statusCode)).toEqual([400, 400]);
    expect(new Set(responses.map((response) => response.body)).size).toBe(1);
    expect(responses[0]?.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 400 for a body that does not validate and for a bad id", async () => {
    const noteId = await annaNote();

    const manage = await call(
      noteId,
      { "x-user-id": annaId },
      { sharedWithUserId: benId, accessType: "manage" },
    );
    const badId = await call(
      "nope",
      { "x-user-id": annaId },
      { sharedWithUserId: benId, accessType: "view" },
    );

    expect(manage.statusCode).toBe(400);
    expect(badId.statusCode).toBe(400);
  });

  it("answers 401 without a signed-in person", async () => {
    const noteId = await annaNote();

    const response = await call(noteId, {}, { sharedWithUserId: benId, accessType: "view" });

    expect(response.statusCode).toBe(401);
  });

  it("answers 403 to a sharee and 404 to a person who cannot see the note", async () => {
    const noteId = await annaNote();
    await annaShares(noteId, benId, "edit");
    const payload = { sharedWithUserId: caraId, accessType: "view" };

    const asSharee = await call(noteId, { "x-user-id": benId }, payload);
    const asStranger = await call(
      noteId,
      { "x-user-id": caraId },
      { ...payload, sharedWithUserId: benId },
    );

    expect(asSharee.statusCode).toBe(403);
    expect(asStranger.statusCode).toBe(404);
  });
});
