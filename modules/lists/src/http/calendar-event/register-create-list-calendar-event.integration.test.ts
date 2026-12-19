// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Logger } from "@offgrid/observability";
import Fastify, { type FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createList } from "../../application/create-list.js";
import { shareList } from "../../application/shares/share-list.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import type { ListCalendarPorts, ListsRouteContext } from "../../types.js";
import { registerListsRoutes } from "../register-lists-routes.js";

const CALENDAR_ID = "3b6f0c52-9d1a-4e7b-8f2a-6c1d9e4b7a10";
const EVENT_ID = "7d8e9f00-1a2b-4c3d-9e4f-5a6b7c8d9e0f";
const LINK_ID = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const NOW = "2026-11-20T08:00:00.000Z";

const logger = { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn(), child: vi.fn() };

const calendarEventRecord = (title: string) => ({
  id: EVENT_ID,
  calendarId: CALENDAR_ID,
  title,
  isAllDay: false,
  startsAt: "2026-11-20T09:00:00.000Z",
  endsAt: "2026-11-20T10:00:00.000Z",
  startDate: null,
  endDate: null,
  location: null,
  description: null,
  reminderOffsetsMinutes: [],
  createdAt: NOW,
  updatedAt: NOW,
});

const crossEntityLinkRecord = {
  id: LINK_ID,
  sourceType: "list",
  sourceId: "",
  targetType: "calendar-event",
  targetId: EVENT_ID,
  createdAt: NOW,
};

const defaultFakePorts = () => ({
  createEvent: vi.fn(async (_calendarId: string, body: { title: string }) => ({
    outcome: "created" as const,
    event: calendarEventRecord(body.title),
  })),
  linkListToEvent: vi.fn(async (listId: string) => ({
    outcome: "linked" as const,
    link: { ...crossEntityLinkRecord, sourceId: listId },
  })),
  removeEvent: vi.fn(async () => ({ outcome: "removed" as const })),
  pause: vi.fn(async () => undefined),
});

const fakePorts = (
  overrides: Partial<ReturnType<typeof defaultFakePorts>> = {},
): ReturnType<typeof defaultFakePorts> => ({
  ...defaultFakePorts(),
  ...overrides,
});

const asCalendarPorts = (ports: ReturnType<typeof defaultFakePorts>) =>
  ports as unknown as ListCalendarPorts;

const timedBody = {
  calendarId: CALENDAR_ID,
  isAllDay: false,
  startsAt: "2026-11-20T09:00:00.000Z",
  endsAt: "2026-11-20T10:00:00.000Z",
};

describe("POST /lists/:id/calendar-event route", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  let app: FastifyInstance;
  let ports: ReturnType<typeof defaultFakePorts>;
  const owner = randomUUID();
  const sharee = randomUUID();
  const stranger = randomUUID();
  const ownerActor = { userId: owner, familyId: null };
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
        calendarPorts: () => asCalendarPorts(ports),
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
    ports = fakePorts();
    logger.error.mockClear();
    await db.admin.query(
      `INSERT INTO lists.user_directory (user_id, display_name, source_version) VALUES
       ($1, 'Owner', 1), ($2, 'Sharee', 1), ($3, 'Stranger', 1)`,
      [owner, sharee, stranger],
    );
  });

  const createShoppingList = () =>
    createList(db.db, ownerActor, ownerScope, {
      scope: "personal",
      title: "Groceries",
      listType: "shopping",
    });

  const post = (listId: string, userId: string, payload: unknown) =>
    app.inject({
      method: "POST",
      url: `/lists/${listId}/calendar-event`,
      payload: payload as Record<string, unknown>,
      headers: { "x-user-id": userId },
    });

  it("answers 201 with the event and the link, titled after the list", async () => {
    const list = await createShoppingList();

    const response = await post(list.id, owner, timedBody);

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      event: { id: EVENT_ID, title: "Groceries", calendarId: CALENDAR_ID },
      link: { targetType: "calendar-event", targetId: EVENT_ID, sourceId: list.id },
    });
    expect(ports.createEvent).toHaveBeenCalledWith(
      CALENDAR_ID,
      expect.objectContaining({ title: "Groceries" }),
    );
  });

  it("answers 404 for a list the caller cannot see, with nothing created", async () => {
    const list = await createShoppingList();

    const response = await post(list.id, stranger, timedBody);

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ error: { code: "NOT_FOUND" } });
    expect(ports.createEvent).not.toHaveBeenCalled();
  });

  it("answers 403 FORBIDDEN for a view sharee, with nothing created", async () => {
    const list = await createShoppingList();
    await shareList(db.db, ownerActor, list.id, {
      sharedWithUserId: sharee,
      accessType: "view",
    });

    const response = await post(list.id, sharee, timedBody);

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ error: { code: "FORBIDDEN" } });
    expect(ports.createEvent).not.toHaveBeenCalled();
  });

  it("answers 422 for a general list, with nothing created", async () => {
    const list = await createList(db.db, ownerActor, ownerScope, {
      scope: "personal",
      title: "Ideas",
      listType: "general",
    });

    const response = await post(list.id, owner, timedBody);

    expect(response.statusCode).toBe(422);
    expect(response.json()).toMatchObject({ error: { code: "VALIDATION_FAILED" } });
    expect(ports.createEvent).not.toHaveBeenCalled();
  });

  it("answers 404 when the calendar is not visible, and does not link", async () => {
    const list = await createShoppingList();
    ports = fakePorts({
      createEvent: vi.fn(async () => ({ outcome: "not-found" as const })),
    });

    const response = await post(list.id, owner, timedBody);

    expect(response.statusCode).toBe(404);
    expect(ports.linkListToEvent).not.toHaveBeenCalled();
    expect(ports.removeEvent).not.toHaveBeenCalled();
  });

  it("answers 400 for an unknown key in the body, with nothing created", async () => {
    const list = await createShoppingList();

    const response = await post(list.id, owner, { ...timedBody, guests: [stranger] });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ error: { code: "VALIDATION_FAILED" } });
    expect(ports.createEvent).not.toHaveBeenCalled();
  });

  it("answers 502 LIST_EVENT_LINK_FAILED and removes the event when the link is refused", async () => {
    const list = await createShoppingList();
    ports = fakePorts({
      linkListToEvent: vi.fn(async () => ({
        outcome: "refused" as const,
        status: 409,
      })),
    });

    const response = await post(list.id, owner, timedBody);

    expect(response.statusCode).toBe(502);
    expect(response.json()).toMatchObject({ error: { code: "LIST_EVENT_LINK_FAILED" } });
    expect(ports.removeEvent).toHaveBeenCalledWith(EVENT_ID);
    expect(JSON.stringify(response.json())).not.toContain("Groceries");
  });

  it("answers 403 and removes the event when the link is refused as forbidden", async () => {
    const list = await createShoppingList();
    ports = fakePorts({
      linkListToEvent: vi.fn(async () => ({
        outcome: "refused" as const,
        status: 403,
      })),
    });

    const response = await post(list.id, owner, timedBody);

    expect(response.statusCode).toBe(403);
    expect(ports.removeEvent).toHaveBeenCalledWith(EVENT_ID);
  });
});
