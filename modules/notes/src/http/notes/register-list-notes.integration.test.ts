// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteListSchema } from "@offgrid/contracts";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNote } from "../../application/notes/create-note.js";
import { shareNote } from "../../application/shares/share-note.js";

describe("GET /notes", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const familyId = randomUUID();
  const annaHeaders = { "x-user-id": annaId };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedFamilyMember(db.admin, familyId, annaId, true);
    app = await createNotesTestApp(db);
    for (const title of ["First", "Second", "Third"]) {
      await createNote(
        db.db,
        { userId: annaId, familyId: null },
        { ownerUserId: annaId, ownerFamilyId: null },
        { scope: "personal", folderId: null, title, content: "", color: null },
      );
    }
  });

  afterEach(async () => {
    await app.close();
  });

  const list = (url: string, headers: Record<string, string> = annaHeaders) =>
    app.inject({ method: "GET", url, headers });

  it("answers 200 with a page of notes, the total and a next cursor", async () => {
    const response = await list("/notes?limit=2");

    expect(response.statusCode).toBe(200);
    const page = noteListSchema.parse(response.json());
    expect(page.items).toHaveLength(2);
    expect(page.total).toBe(3);
    expect(page.nextCursor).not.toBeNull();
  });

  it("answers the next page with the rest and no cursor", async () => {
    const first = noteListSchema.parse((await list("/notes?limit=2")).json());

    const second = noteListSchema.parse(
      (await list(`/notes?limit=2&cursor=${first.nextCursor}`)).json(),
    );

    expect(second.items).toHaveLength(1);
    expect(second.nextCursor).toBeNull();
  });

  it("answers 400 VALIDATION_FAILED for an unknown query key", async () => {
    const response = await list("/notes?sortBy=title");

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  const createPackingNote = () =>
    createNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      {
        scope: "personal",
        folderId: null,
        title: "Packing",
        content: "- [ ] Passport\n- [x] Socks",
        color: null,
      },
    );

  it("answers only the notes with open to-do items for hasOpenTodos=true", async () => {
    await createPackingNote();

    const response = await list("/notes?hasOpenTodos=true");

    expect(response.statusCode).toBe(200);
    const page = noteListSchema.parse(response.json());
    expect(page.items.map((item) => item.title)).toEqual(["Packing"]);
    expect(page.items[0]).toMatchObject({ openTodoCount: 1, totalTodoCount: 2 });
    expect(page.total).toBe(1);
  });

  it("answers only the notes without open to-do items for hasOpenTodos=false", async () => {
    await createPackingNote();

    const response = await list("/notes?hasOpenTodos=false&sort=created&direction=asc");

    expect(response.statusCode).toBe(200);
    const page = noteListSchema.parse(response.json());
    expect(page.items.map((item) => item.title)).toEqual(["First", "Second", "Third"]);
    expect(page.total).toBe(3);
  });

  it("answers 400 VALIDATION_FAILED for a cursor that does not decode", async () => {
    const response = await list("/notes?cursor=garbage");

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 400 VALIDATION_FAILED for a family list with no active family", async () => {
    const response = await list("/notes?scope=family");

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 401 UNAUTHENTICATED without a signed-in person", async () => {
    const response = await list("/notes", {});

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("answers each card with its open to-do items and their toggle index", async () => {
    await createPackingNote();

    const page = noteListSchema.parse((await list("/notes?hasOpenTodos=true")).json());

    expect(page.items[0]?.openTodoItems).toEqual([{ index: 0, text: "Passport" }]);
  });

  it("answers a shared note with open to-do items only for the person it is shared with", async () => {
    const benId = randomUUID();
    const eveId = randomUUID();
    await seedUserDirectory(db.admin, benId, "Ben");
    const created = await createPackingNote();
    if (created.outcome !== "found") {
      throw new Error("the note was not created");
    }
    await shareNote(db.db, { userId: annaId, familyId: null }, created.value.id, {
      sharedWithUserId: benId,
      accessType: "view",
    });

    const shared = await list("/notes?hasOpenTodos=true", { "x-user-id": benId });
    const stranger = await list("/notes?hasOpenTodos=true", { "x-user-id": eveId });

    expect(noteListSchema.parse(shared.json()).items.map((item) => item.title)).toEqual([
      "Packing",
    ]);
    expect(noteListSchema.parse(stranger.json()).items).toEqual([]);
  });
});
