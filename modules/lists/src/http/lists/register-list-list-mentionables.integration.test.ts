// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Logger } from "@offgrid/observability";
import Fastify, { type FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { createList } from "../../application/create-list.js";
import { shareList } from "../../application/shares/share-list.js";
import { trashList } from "../../application/trash-list.js";
import type { ListCalendarPorts, ListsRouteContext } from "../../types.js";
import { registerListsRoutes } from "../register-lists-routes.js";

const logger = { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn(), child: vi.fn() };

describe("GET /lists/:id/mentionables route", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  let app: FastifyInstance;
  const owner = randomUUID();
  const member = randomUUID();
  const viewer = randomUUID();
  const editor = randomUUID();
  const stranger = randomUUID();
  const familyId = randomUUID();
  const ownerActor = { userId: owner, familyId: null };

  beforeAll(async () => {
    db = await startListsTestDatabase();
    app = Fastify();
    await app.register(async (api) =>
      registerListsRoutes(api, {
        db: db.db,
        logger: logger as unknown as Logger,
        currentUserId: (request) => request.headers["x-user-id"]?.toString() ?? null,
        currentFamilyId: () => null,
        calendarPorts: () => ({}) as unknown as ListCalendarPorts,
      } satisfies ListsRouteContext),
    );
    await app.ready();
  }, 120_000);

  afterAll(async () => {
    await app.close();
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    logger.error.mockClear();
    await seedUserDirectory(db.admin, owner, "Owner");
    await seedUserDirectory(db.admin, member, "Member");
    await seedUserDirectory(db.admin, viewer, "Viewer");
    await seedUserDirectory(db.admin, editor, "Editor");
    await seedUserDirectory(db.admin, stranger, "Stranger");
  });

  const createPersonalList = async (): Promise<string> => {
    const list = await createList(
      db.db,
      ownerActor,
      { ownerUserId: owner, ownerFamilyId: null },
      { scope: "personal", title: "Groceries", listType: "shopping" },
    );
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: viewer, accessType: "view" });
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: editor, accessType: "edit" });
    return list.id;
  };

  const get = (listId: string, userId?: string) =>
    app.inject({
      method: "GET",
      url: `/lists/${listId}/mentionables`,
      headers: userId === undefined ? {} : { "x-user-id": userId },
    });

  const namesIn = (body: string): string[] =>
    (JSON.parse(body) as { users: { displayName: string }[] }).users.map(
      (user) => user.displayName,
    );

  it("answers the owner of a personal list with the sharees and not the owner", async () => {
    const response = await get(await createPersonalList(), owner);

    expect(response.statusCode).toBe(200);
    expect(namesIn(response.body)).toEqual(["Editor", "Viewer"]);
  });

  it("answers an edit sharee with the owner and the other sharees", async () => {
    const response = await get(await createPersonalList(), editor);

    expect(response.statusCode).toBe(200);
    expect(namesIn(response.body)).toEqual(["Owner", "Viewer"]);
  });

  it("answers a member of a family list with the members and sharees, not the caller", async () => {
    await seedFamilyMember(db.admin, familyId, owner, true);
    await seedFamilyMember(db.admin, familyId, member, true);
    const familyActor = { userId: owner, familyId };
    const list = await createList(
      db.db,
      familyActor,
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", title: "Home", listType: "general" },
    );
    await shareList(db.db, familyActor, list.id, { sharedWithUserId: viewer, accessType: "view" });

    const response = await get(list.id, owner);

    expect(response.statusCode).toBe(200);
    expect(namesIn(response.body)).toEqual(["Member", "Viewer"]);
  });

  it("answers 403 for a view sharee", async () => {
    const response = await get(await createPersonalList(), viewer);

    expect(response.statusCode).toBe(403);
    expect(response.body).not.toContain("Owner");
  });

  it("answers 404 for a person who cannot see the list", async () => {
    const response = await get(await createPersonalList(), stranger);

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 404 for a list that does not exist or is in the trash", async () => {
    const listId = await createPersonalList();
    await trashList(db.db, ownerActor, listId);

    expect((await get(listId, owner)).statusCode).toBe(404);
    expect((await get(randomUUID(), owner)).statusCode).toBe(404);
  });

  it("answers 401 without a signed-in person", async () => {
    const response = await get(await createPersonalList());

    expect(response.statusCode).toBe(401);
  });

  it("answers 400 VALIDATION_FAILED for a list id that is not a UUID", async () => {
    const response = await get("not-a-uuid", owner);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });
});
