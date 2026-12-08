// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteTagCountListSchema } from "@offgrid/contracts";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNote } from "../../application/notes/create-note.js";
import { createNoteFolder } from "../../application/folders/create-note-folder.js";

describe("GET /notes/tags", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const familyId = randomUUID();

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    app = await createNotesTestApp(db);
    const anna = { userId: annaId, familyId: null };
    await createNote(
      db.db,
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Pancakes", content: "#recipes", color: null },
    );
    await createNote(
      db.db,
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      {
        scope: "personal",
        folderId: null,
        title: "Waffles",
        content: "#recipes #gifts",
        color: null,
      },
    );
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Menu", content: "#dinner", color: null },
    );
  });

  afterEach(async () => {
    await app.close();
  });

  const call = (url: string, headers: Record<string, string>) =>
    app.inject({ method: "GET", url, headers });

  it("answers 200 with the tags and their counts, most used first, and is not read as a note id", async () => {
    const response = await call("/notes/tags", { "x-user-id": annaId });

    expect(response.statusCode).toBe(200);
    expect(noteTagCountListSchema.parse(response.json())).toEqual({
      tags: [
        { tag: "recipes", count: 2 },
        { tag: "gifts", count: 1 },
      ],
    });
  });

  it("counts the family notes when the family header names the active family", async () => {
    const response = await call("/notes/tags?scope=family", {
      "x-user-id": annaId,
      "x-family-id": familyId,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ tags: [{ tag: "dinner", count: 1 }] });
  });

  it("answers 400 VALIDATION_FAILED for the family scope without an active family", async () => {
    const response = await call("/notes/tags?scope=family", { "x-user-id": annaId });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 400 VALIDATION_FAILED for an unknown scope or an unknown parameter", async () => {
    const badScope = await call("/notes/tags?scope=all", { "x-user-id": annaId });
    const unknownParameter = await call("/notes/tags?limit=5", { "x-user-id": annaId });

    expect(badScope.statusCode).toBe(400);
    expect(badScope.json()).toMatchObject({ code: "VALIDATION_FAILED" });
    expect(unknownParameter.statusCode).toBe(400);
    expect(unknownParameter.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 404 NOT_FOUND for a folder the caller cannot see", async () => {
    const response = await call(`/notes/tags?folderId=${randomUUID()}`, { "x-user-id": annaId });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 200 with the tags of the notes in a folder", async () => {
    const folder = await createNoteFolder(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", parentId: null, name: "Trips" },
    );
    if (folder.outcome !== "found") {
      throw new Error("seed folder was not created");
    }
    await createNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      {
        scope: "personal",
        folderId: folder.value.id,
        title: "Packing",
        content: "#camping",
        color: null,
      },
    );

    const response = await call(`/notes/tags?folderId=${folder.value.id}`, {
      "x-user-id": annaId,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ tags: [{ tag: "camping", count: 1 }] });
  });

  it("answers 401 UNAUTHENTICATED without a signed-in person", async () => {
    const response = await call("/notes/tags", {});

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
