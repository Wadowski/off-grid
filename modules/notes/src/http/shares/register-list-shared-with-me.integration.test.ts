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
import { sharedNotesGroupListSchema } from "@offgrid/contracts";

describe("GET /notes/shared-with-me", { timeout: 60_000 }, () => {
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

  const call = (headers: Record<string, string>) =>
    app.inject({ method: "GET", url: "/notes/shared-with-me", headers });

  it("is not captured by the note id route and answers the groups", async () => {
    const noteId = await annaNote();
    await annaShares(noteId, benId, "edit");

    const response = await call({ "x-user-id": benId });

    expect(response.statusCode).toBe(200);
    expect(sharedNotesGroupListSchema.parse(response.json()).groups).toMatchObject([
      { sharedByDisplayName: "Anna", notes: [{ id: noteId, accessType: "edit" }] },
    ]);
  });

  it("answers an empty list when nothing is shared and 401 without a person", async () => {
    expect((await call({ "x-user-id": benId })).json()).toEqual({ groups: [] });
    expect((await call({})).statusCode).toBe(401);
  });
});
