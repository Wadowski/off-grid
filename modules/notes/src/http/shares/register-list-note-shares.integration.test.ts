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
import { noteShareListSchema } from "@offgrid/contracts";

describe("GET /notes/:id/shares", { timeout: 60_000 }, () => {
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

  const call = (id: string, headers: Record<string, string>) =>
    app.inject({ method: "GET", url: `/notes/${id}/shares`, headers });

  it("answers 200 with all shares for the owner and only their own for a sharee", async () => {
    const noteId = await annaNote();
    await annaShares(noteId, benId);
    await annaShares(noteId, caraId);

    const asOwner = await call(noteId, { "x-user-id": annaId });
    const asSharee = await call(noteId, { "x-user-id": benId });

    expect(noteShareListSchema.parse(asOwner.json()).shares).toHaveLength(2);
    expect(noteShareListSchema.parse(asSharee.json()).shares).toHaveLength(1);
  });

  it("answers 400, 401 and 404", async () => {
    const noteId = await annaNote();

    expect((await call("nope", { "x-user-id": annaId })).statusCode).toBe(400);
    expect((await call(noteId, {})).statusCode).toBe(401);
    expect((await call(noteId, { "x-user-id": caraId })).statusCode).toBe(404);
  });
});
