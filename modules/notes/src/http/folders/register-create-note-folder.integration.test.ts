// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteFolderSchema } from "@offgrid/contracts";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createNotesTestApp } from "../../../test/create-notes-test-app.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";

describe("POST /note-folders", { timeout: 60_000 }, () => {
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

  const create = (
    payload: Record<string, unknown>,
    headers: Record<string, string> = annaHeaders,
  ) => app.inject({ method: "POST", url: "/note-folders", headers, payload });

  it("answers 201 with the personal folder", async () => {
    const response = await create({ scope: "personal", parentId: null, name: "Recipes" });

    expect(response.statusCode).toBe(201);
    expect(noteFolderSchema.parse(response.json())).toMatchObject({
      name: "Recipes",
      noteCount: 0,
      ownerUserId: annaId,
    });
  });

  it("answers 201 with a family folder when the caller has an active family", async () => {
    const response = await create({ scope: "family", parentId: null, name: "Trips" }, annaInFamily);

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ ownerFamilyId: familyId, ownerUserId: null });
  });

  it("answers 400 VALIDATION_FAILED for a family folder with no active family", async () => {
    const response = await create({ scope: "family", parentId: null, name: "Trips" });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });

  it("answers 409 NAME_TAKEN without echoing the folder name", async () => {
    await create({ scope: "personal", parentId: null, name: "Secret plans" });

    const response = await create({ scope: "personal", parentId: null, name: "Secret plans" });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      code: "NAME_TAKEN",
      message: "A folder with this name already exists here.",
    });
  });

  it("answers 404 for a parent that is not visible to the caller", async () => {
    const response = await create({
      scope: "personal",
      parentId: randomUUID(),
      name: "Soups",
    });

    expect(response.statusCode).toBe(404);
  });
});
