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

describe("DELETE /notes/:id/shares/:sharedWithUserId", { timeout: 60_000 }, () => {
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

  const call = (id: string, userId: string, headers: Record<string, string>) =>
    app.inject({ method: "DELETE", url: `/notes/${id}/shares/${userId}`, headers });

  it("answers 204 for the owner and for a sharee who leaves", async () => {
    const noteId = await annaNote();
    await annaShares(noteId, benId);
    await annaShares(noteId, caraId);

    const byOwner = await call(noteId, benId, { "x-user-id": annaId });
    const byCara = await call(noteId, caraId, { "x-user-id": caraId });

    expect([byOwner.statusCode, byCara.statusCode]).toEqual([204, 204]);
  });

  it("answers 400 for a bad id and 401 without a signed-in person", async () => {
    const noteId = await annaNote();

    expect((await call(noteId, "nope", { "x-user-id": annaId })).statusCode).toBe(400);
    expect((await call(noteId, benId, {})).statusCode).toBe(401);
  });

  it("answers 403 when a sharee removes the share of someone else", async () => {
    const noteId = await annaNote();
    await annaShares(noteId, benId);
    await annaShares(noteId, caraId);

    expect((await call(noteId, caraId, { "x-user-id": benId })).statusCode).toBe(403);
  });

  it("answers 404 for a missing share and for an invisible note", async () => {
    const noteId = await annaNote();

    const missing = await call(noteId, benId, { "x-user-id": annaId });
    const invisible = await call(noteId, benId, { "x-user-id": caraId });

    expect([missing.statusCode, invisible.statusCode]).toEqual([404, 404]);
  });
});
