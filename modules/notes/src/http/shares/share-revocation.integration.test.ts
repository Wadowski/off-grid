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

describe("access after a share changes or ends", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const benId = randomUUID();
  let noteId = "";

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
    app = await createNotesTestApp(db);
    noteId = await seedNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
    );
    await shareNote(db.db, { userId: annaId, familyId: null }, noteId, {
      sharedWithUserId: benId,
      accessType: "view",
    });
  });

  afterEach(async () => {
    await app.close();
  });

  const asBen = { "x-user-id": benId };
  const asAnna = { "x-user-id": annaId };

  const inject = (
    method: "GET" | "POST" | "PATCH" | "DELETE",
    url: string,
    headers: object,
    payload?: object,
  ) => app.inject({ method, url, headers: headers as Record<string, string>, payload });

  const removeBensShare = () => inject("DELETE", `/notes/${noteId}/shares/${benId}`, asAnna);

  const versionSeenByBen = async (): Promise<number> => {
    const response = await inject("GET", `/notes/${noteId}`, asBen);
    return (response.json() as { version: number }).version;
  };

  it.each([
    ["reads the note", () => inject("GET", `/notes/${noteId}`, asBen)],
    [
      "saves a change",
      async () =>
        inject("PATCH", `/notes/${noteId}`, asBen, { expectedVersion: 1, title: "Changed" }),
    ],
    ["lists its mentionable people", () => inject("GET", `/notes/${noteId}/mentionables`, asBen)],
    ["pins the note", () => inject("PUT", `/notes/${noteId}/pin`, asBen)],
    ["moves the note to the trash", () => inject("POST", `/notes/${noteId}/trash`, asBen)],
    [
      "shares the note again",
      () =>
        inject("POST", `/notes/${noteId}/shares`, asBen, {
          sharedWithUserId: annaId,
          accessType: "view",
        }),
    ],
    ["lists the shares", () => inject("GET", `/notes/${noteId}/shares`, asBen)],
  ])(
    "answers 404 to a former sharee who %s, right after the share is removed",
    async (_label, attempt) => {
      expect((await removeBensShare()).statusCode).toBe(204);

      const response = await attempt();

      expect(response.statusCode).toBe(404);
    },
  );

  it("drops the note from the lists of a former sharee at once", async () => {
    expect((await inject("GET", "/notes", asBen)).body).toContain(noteId);

    await removeBensShare();

    expect((await inject("GET", "/notes", asBen)).body).not.toContain(noteId);
    expect((await inject("GET", "/notes/shared-with-me", asBen)).body).not.toContain(noteId);
  });

  it("applies a change from view to edit to the sharee's next request", async () => {
    const refusedBefore = await inject("PATCH", `/notes/${noteId}`, asBen, {
      expectedVersion: await versionSeenByBen(),
      title: "Changed",
    });
    expect(refusedBefore.statusCode).toBe(403);

    await inject("PATCH", `/notes/${noteId}/shares/${benId}`, asAnna, { accessType: "edit" });
    const allowedAfter = await inject("PATCH", `/notes/${noteId}`, asBen, {
      expectedVersion: await versionSeenByBen(),
      title: "Changed",
    });

    expect(allowedAfter.statusCode).toBe(200);
  });

  it("applies a change from edit to view to the sharee's next request", async () => {
    await inject("PATCH", `/notes/${noteId}/shares/${benId}`, asAnna, { accessType: "edit" });
    const allowedBefore = await inject("PATCH", `/notes/${noteId}`, asBen, {
      expectedVersion: await versionSeenByBen(),
      title: "Changed",
    });
    expect(allowedBefore.statusCode).toBe(200);

    await inject("PATCH", `/notes/${noteId}/shares/${benId}`, asAnna, { accessType: "view" });
    const refusedAfter = await inject("PATCH", `/notes/${noteId}`, asBen, {
      expectedVersion: await versionSeenByBen(),
      title: "Changed again",
    });

    expect(refusedAfter.statusCode).toBe(403);
  });

  it("hides a trashed note from the sharee until it is restored", async () => {
    expect((await inject("GET", `/notes/${noteId}`, asBen)).statusCode).toBe(200);

    await inject("POST", `/notes/${noteId}/trash`, asAnna);
    expect((await inject("GET", `/notes/${noteId}`, asBen)).statusCode).toBe(404);
    expect((await inject("GET", "/notes", asBen)).body).not.toContain(noteId);

    await inject("POST", `/notes/${noteId}/restore`, asAnna);
    expect((await inject("GET", `/notes/${noteId}`, asBen)).statusCode).toBe(200);
  });
});
