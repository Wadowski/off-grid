// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Logger } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createList } from "../create-list.js";
import { trashList } from "../trash-list.js";
import { shareList } from "../shares/share-list.js";
import type { CreateListCalendarEventInput, ListCalendarPorts } from "../../types.js";
import { createListCalendarEvent } from "./create-list-calendar-event.js";

const CALENDAR_ID = "3b6f0c52-9d1a-4e7b-8f2a-6c1d9e4b7a10";
const EVENT_ID = "7d8e9f00-1a2b-4c3d-9e4f-5a6b7c8d9e0f";

const logger = { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn(), child: vi.fn() };

const linkedPorts = () => {
  const ports = {
    createEvent: vi.fn(async () => ({
      outcome: "created" as const,
      event: { id: EVENT_ID } as never,
    })),
    linkListToEvent: vi.fn(async () => ({
      outcome: "linked" as const,
      link: { id: randomUUID() } as never,
    })),
    removeEvent: vi.fn(async () => ({ outcome: "removed" as const })),
    pause: vi.fn(async () => undefined),
  };
  return { ports, asPorts: ports as unknown as ListCalendarPorts };
};

const timedInput = {
  calendarId: CALENDAR_ID,
  isAllDay: false,
  startsAt: "2026-11-20T09:00:00Z",
  endsAt: "2026-11-20T10:00:00Z",
} as CreateListCalendarEventInput;

describe("createListCalendarEvent", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const owner = randomUUID();
  const sharee = randomUUID();
  const stranger = randomUUID();
  const ownerActor = { userId: owner, familyId: null };
  const shareeActor = { userId: sharee, familyId: null };
  const strangerActor = { userId: stranger, familyId: null };
  const ownerScope = { ownerUserId: owner, ownerFamilyId: null };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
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

  it("creates the event with the list title and links it to the list", async () => {
    const list = await createShoppingList();
    const { ports, asPorts } = linkedPorts();

    const outcome = await createListCalendarEvent(
      db.db,
      asPorts,
      logger as unknown as Logger,
      ownerActor,
      list.id,
      timedInput,
    );

    expect(outcome.outcome).toBe("created");
    expect(ports.createEvent).toHaveBeenCalledWith(
      CALENDAR_ID,
      expect.objectContaining({ title: "Groceries" }),
    );
    expect(ports.linkListToEvent).toHaveBeenCalledWith(list.id, EVENT_ID);
  });

  it("refuses a general list and creates nothing", async () => {
    const list = await createList(db.db, ownerActor, ownerScope, {
      scope: "personal",
      title: "Ideas",
      listType: "general",
    });
    const { ports, asPorts } = linkedPorts();

    const outcome = await createListCalendarEvent(
      db.db,
      asPorts,
      logger as unknown as Logger,
      ownerActor,
      list.id,
      timedInput,
    );

    expect(outcome).toEqual({ outcome: "not-shopping" });
    expect(ports.createEvent).not.toHaveBeenCalled();
  });

  it("answers not-found for a trashed list and creates nothing", async () => {
    const list = await createShoppingList();
    await trashList(db.db, ownerActor, list.id);
    const { ports, asPorts } = linkedPorts();

    const outcome = await createListCalendarEvent(
      db.db,
      asPorts,
      logger as unknown as Logger,
      ownerActor,
      list.id,
      timedInput,
    );

    expect(outcome).toEqual({ outcome: "not-found" });
    expect(ports.createEvent).not.toHaveBeenCalled();
  });

  it("answers not-found for a list the caller cannot see and creates nothing", async () => {
    const list = await createShoppingList();
    const { ports, asPorts } = linkedPorts();

    const outcome = await createListCalendarEvent(
      db.db,
      asPorts,
      logger as unknown as Logger,
      strangerActor,
      list.id,
      timedInput,
    );

    expect(outcome).toEqual({ outcome: "not-found" });
    expect(ports.createEvent).not.toHaveBeenCalled();
  });

  it("answers forbidden for a view sharee and creates nothing", async () => {
    const list = await createShoppingList();
    await shareList(db.db, ownerActor, list.id, {
      sharedWithUserId: sharee,
      accessType: "view",
    });
    const { ports, asPorts } = linkedPorts();

    const outcome = await createListCalendarEvent(
      db.db,
      asPorts,
      logger as unknown as Logger,
      shareeActor,
      list.id,
      timedInput,
    );

    expect(outcome).toEqual({ outcome: "forbidden" });
    expect(ports.createEvent).not.toHaveBeenCalled();
  });
});
