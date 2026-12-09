// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteListSchema } from "@offgrid/contracts";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNote } from "../../application/notes/create-note.js";
import { shareNote } from "../../application/shares/share-note.js";

describe("GET /notes with q", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const annaHeaders = { "x-user-id": annaId };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    app = await createNotesTestApp(db);
    await createNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      {
        scope: "personal",
        folderId: null,
        title: "Gift ideas",
        content: "Wooden spoon",
        color: null,
      },
    );
  });

  afterEach(async () => {
    await app.close();
  });

  const list = (url: string, headers: Record<string, string> = annaHeaders) =>
    app.inject({ method: "GET", url, headers });

  it("answers 200 with the matching note and its total", async () => {
    const response = await list("/notes?q=spoon");

    expect(response.statusCode).toBe(200);
    const page = noteListSchema.parse(response.json());
    expect(page.items.map((item) => item.title)).toEqual(["Gift ideas"]);
    expect(page.total).toBe(1);
  });

  it("answers 400 for a search text longer than 200 characters", async () => {
    const response = await list(`/notes?q=${"a".repeat(201)}`);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 400 for a search text that is only spaces", async () => {
    const response = await list("/notes?q=%20%20%20");

    expect(response.statusCode).toBe(400);
  });

  it("answers 200 with an empty page for a search text with no letter or digit", async () => {
    const response = await list("/notes?q=%3A*%26%7C!()");

    expect(response.statusCode).toBe(200);
    expect(noteListSchema.parse(response.json())).toEqual({
      items: [],
      nextCursor: null,
      total: 0,
    });
  });

  it("answers 200 for tsquery operator characters and does not fail", async () => {
    const response = await list("/notes?q=spoon%27%20%7C%20%5C");

    expect(response.statusCode).toBe(200);
  });

  it("answers 400 for a list cursor sent with a search text", async () => {
    await createNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Second", content: "", color: null },
    );
    const first = await list("/notes?limit=1");
    const cursor = noteListSchema.parse(first.json()).nextCursor;
    const response = await list(`/notes?q=spoon&cursor=${encodeURIComponent(cursor ?? "")}`);

    expect(response.statusCode).toBe(400);
  });

  it("finds a note shared with the caller and does not find it for a stranger", async () => {
    const benId = randomUUID();
    const eveId = randomUUID();
    await seedUserDirectory(db.admin, benId, "Ben");
    const created = await createNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Trip", content: "Lighthouse map", color: null },
    );
    if (created.outcome !== "found") {
      throw new Error("the note was not created");
    }
    await shareNote(db.db, { userId: annaId, familyId: null }, created.value.id, {
      sharedWithUserId: benId,
      accessType: "view",
    });

    const shared = await list("/notes?q=Lighthouse", { "x-user-id": benId });
    const stranger = await list("/notes?q=Lighthouse", { "x-user-id": eveId });

    expect(shared.body).toContain(created.value.id);
    expect(stranger.body).not.toContain(created.value.id);
  });
});
