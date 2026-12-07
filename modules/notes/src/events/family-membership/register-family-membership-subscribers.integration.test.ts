// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { familyMemberAddedV1, familyMemberRemovedV1 } from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readFamilyMembership } from "../../../test/read-family-membership.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { registerFamilyMembershipSubscribers } from "./register-family-membership-subscribers.js";

describe("family membership subscriber", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const familyId = randomUUID();
  const userId = randomUUID();

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query("TRUNCATE outbox.event, outbox.subscriber_cursor, outbox.dead_letter");
  });

  const publishJoin = (sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        familyMemberAddedV1,
        { familyId, sourceVersion },
        { userId, role: "member" },
      ),
    );

  const publishLeave = (sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberRemovedV1, { familyId, sourceVersion }, { userId }),
    );

  const createBus = (errorSink = createMemoryErrorSink()) =>
    createEventBus({ pool: db.pool, errorSink, retryDelayMs: () => 0 });

  const stored = () => readFamilyMembership(db.admin, familyId, userId);

  it("adds a member when a person joins a family", async () => {
    const bus = createBus();
    registerFamilyMembershipSubscribers({ eventBus: bus, db: db.db });
    await publishJoin(1);

    await bus.deliverPending();

    expect(await stored()).toEqual({ source_version: 1, is_member: true });
  });

  it("keeps the row and marks it as no longer a member when the person leaves", async () => {
    const bus = createBus();
    registerFamilyMembershipSubscribers({ eventBus: bus, db: db.db });
    await publishJoin(1);
    await publishLeave(2);

    await bus.deliverPending();

    expect(await stored()).toEqual({ source_version: 2, is_member: false });
  });

  it("follows a join, a leave and a rejoin delivered one at a time", async () => {
    const bus = createBus();
    registerFamilyMembershipSubscribers({ eventBus: bus, db: db.db });

    await publishJoin(1);
    await bus.deliverPending();
    await publishLeave(2);
    await bus.deliverPending();
    expect(await stored()).toEqual({ source_version: 2, is_member: false });

    await publishJoin(3);
    await bus.deliverPending();
    expect(await stored()).toEqual({ source_version: 3, is_member: true });
  });

  it("ignores a repeated and an older delivery", async () => {
    const bus = createBus();
    registerFamilyMembershipSubscribers({ eventBus: bus, db: db.db });
    await publishJoin(1);
    await publishLeave(2);
    await bus.deliverPending();

    await db.admin.query("DELETE FROM outbox.subscriber_cursor");
    await bus.deliverPending();

    expect(await stored()).toEqual({ source_version: 2, is_member: false });
  });

  it("stores a person whose first event is not version 1 as a non-member, so access stays denied", async () => {
    const bus = createBus();
    registerFamilyMembershipSubscribers({ eventBus: bus, db: db.db });
    await publishJoin(2);

    await bus.deliverPending();

    expect(await stored()).toEqual({ source_version: 2, is_member: false });
  });

  it("halts on a gap and records the error", async () => {
    const errorSink = createMemoryErrorSink();
    const bus = createBus(errorSink);
    registerFamilyMembershipSubscribers({ eventBus: bus, db: db.db });

    await publishJoin(1);
    await bus.deliverPending();
    await publishJoin(3);
    await publishLeave(4);
    await bus.deliverPending();

    expect(errorSink.list().length).toBeGreaterThan(0);
    expect(await stored()).toEqual({ source_version: 1, is_member: true });
  });
});
