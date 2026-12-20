// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Logger } from "@offgrid/observability";
import Fastify, { type FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createList } from "../../application/create-list.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import type { ListCalendarPorts, ListsRouteContext } from "../../types.js";
import { registerListsRoutes } from "../register-lists-routes.js";

const logger = { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn(), child: vi.fn() };

describe("GET /lists/:id/items route", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  let app: FastifyInstance;
  const owner = randomUUID();
  const stranger = randomUUID();
  const ownerScope = { ownerUserId: owner, ownerFamilyId: null };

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
    logger.error.mockClear();
  });

  const createShoppingList = () =>
    createList(db.db, { userId: owner, familyId: null }, ownerScope, {
      scope: "personal",
      title: "Groceries",
      listType: "shopping",
    });

  const get = (listId: string, userId: string) =>
    app.inject({
      method: "GET",
      url: `/lists/${listId}/items`,
      headers: { "x-user-id": userId },
    });

  it("answers 200 with the items of a list the caller can see", async () => {
    const list = await createShoppingList();

    const response = await get(list.id, owner);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ items: [] });
  });

  it("answers 404 for a list that does not exist", async () => {
    const response = await get(randomUUID(), owner);

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 404 for a list the caller cannot see, without revealing it", async () => {
    const list = await createShoppingList();

    const response = await get(list.id, stranger);

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
    expect(JSON.stringify(response.json())).not.toContain("Groceries");
  });

  it("answers 400 VALIDATION_FAILED for a list id that is not a UUID", async () => {
    const response = await get("not-a-uuid", owner);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
  });
});
