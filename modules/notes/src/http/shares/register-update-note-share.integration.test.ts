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

describe("PATCH /notes/:id/shares/:sharedWithUserId", { timeout: 60_000 }, () => {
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

  const call = (id: string, userId: string, headers: Record<string, string>, payload: unknown) =>
    app.inject({
      method: "PATCH",
      url: `/notes/${id}/shares/${userId}`,
      headers,
      payload: payload as object,
    });

  it("answers 200 with the changed share", async () => {
    const noteId = await annaNote();
    await annaShares(noteId, benId);

    const response = await call(noteId, benId, { "x-user-id": annaId }, { accessType: "edit" });

    expect(response.statusCode).toBe(200);
    expect(noteShareSchema.parse(response.json())).toMatchObject({ accessType: "edit" });
  });

  it("answers 400 for an invalid level or id", async () => {
    const noteId = await annaNote();

    const level = await call(noteId, benId, { "x-user-id": annaId }, { accessType: "manage" });
    const id = await call(noteId, "nope", { "x-user-id": annaId }, { accessType: "edit" });

    expect([level.statusCode, id.statusCode]).toEqual([400, 400]);
  });

  it("answers 401 without a signed-in person", async () => {
    const noteId = await annaNote();

    expect((await call(noteId, benId, {}, { accessType: "edit" })).statusCode).toBe(401);
  });

  it("answers 403 to a sharee and 404 for a missing share or invisible note", async () => {
    const noteId = await annaNote();
    await annaShares(noteId, benId);

    const asSharee = await call(noteId, benId, { "x-user-id": benId }, { accessType: "edit" });
    const missing = await call(noteId, caraId, { "x-user-id": annaId }, { accessType: "edit" });
    const invisible = await call(noteId, benId, { "x-user-id": caraId }, { accessType: "edit" });

    expect([asSharee.statusCode, missing.statusCode, invisible.statusCode]).toEqual([
      403, 404, 404,
    ]);
  });
});
