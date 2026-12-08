// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteSchema } from "@offgrid/contracts";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";

describe("POST /notes", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  let app: FastifyInstance;
  const annaId = randomUUID();
  const familyId = randomUUID();
  const annaHeaders = { "x-user-id": annaId };
  const annaInFamily = { "x-user-id": annaId, "x-family-id": familyId };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, annaId, true);
    app = await createNotesTestApp(db);
  });

  afterEach(async () => {
    await app.close();
  });

  const create = (payload: unknown, headers: Record<string, string> = annaHeaders) =>
    app.inject({
      method: "POST",
      url: "/notes",
      headers,
      payload: payload as Record<string, unknown>,
    });

  it("answers 201 with the personal note at version 1", async () => {
    const response = await create({
      scope: "personal",
      title: "Gift ideas",
      content: "Wooden spoon #gifts",
    });

    expect(response.statusCode).toBe(201);
    expect(noteSchema.parse(response.json())).toMatchObject({
      title: "Gift ideas",
      version: 1,
      tags: ["gifts"],
      access: "manage",
    });
  });

  it("answers 201 with a family note of the active family", async () => {
    const response = await create({ scope: "family", title: "Weekly menu" }, annaInFamily);

    expect(response.statusCode).toBe(201);
    expect(noteSchema.parse(response.json())).toMatchObject({
      ownerFamilyId: familyId,
      access: "edit",
    });
  });

  it("answers 400 VALIDATION_FAILED for a family note with no active family", async () => {
    const response = await create({ scope: "family", title: "Weekly menu" });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 400 VALIDATION_FAILED for a title over the limit", async () => {
    const response = await create({ scope: "personal", title: "x".repeat(201) });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 400 VALIDATION_FAILED for content over the limit", async () => {
    const response = await create({ scope: "personal", content: "x".repeat(200001) });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 400 VALIDATION_FAILED for an unknown field", async () => {
    const response = await create({ scope: "personal", owner: "someone" });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 404 NOT_FOUND for a folder that belongs to someone else", async () => {
    const folderId = randomUUID();
    await db.admin.query(
      "INSERT INTO notes.folder (folder_id, user_id, name) VALUES ($1, $2, 'Private')",
      [folderId, randomUUID()],
    );

    const response = await create({ scope: "personal", folderId });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 401 UNAUTHENTICATED without a signed-in person", async () => {
    const response = await create({ scope: "personal" }, {});

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
