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
import { noteShareTargetListSchema } from "@offgrid/contracts";

describe("GET /notes/share-targets", { timeout: 60_000 }, () => {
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

  const call = (query: string, headers: Record<string, string>) =>
    app.inject({ method: "GET", url: `/notes/share-targets${query}`, headers });

  it("is not captured by the note id route and lists people but not the caller", async () => {
    const response = await call("", { "x-user-id": annaId });

    expect(response.statusCode).toBe(200);
    expect(
      noteShareTargetListSchema.parse(response.json()).users.map((user) => user.displayName),
    ).toEqual(["Ben", "Cara"]);
  });

  it("filters by query and pages with a cursor", async () => {
    const first = await call("?limit=1", { "x-user-id": annaId });
    const cursor = noteShareTargetListSchema.parse(first.json()).nextCursor;
    const second = await call(`?limit=1&cursor=${cursor}`, { "x-user-id": annaId });
    const filtered = await call("?query=car", { "x-user-id": annaId });

    expect(noteShareTargetListSchema.parse(second.json()).users[0]?.displayName).toBe("Cara");
    expect(noteShareTargetListSchema.parse(filtered.json()).users).toHaveLength(1);
  });

  it("answers 400 for a bad limit or cursor and 401 without a person", async () => {
    expect((await call("?limit=0", { "x-user-id": annaId })).statusCode).toBe(400);
    expect((await call("?cursor=nonsense", { "x-user-id": annaId })).statusCode).toBe(400);
    expect((await call("", {})).statusCode).toBe(401);
  });
});
