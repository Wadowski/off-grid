// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
} from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readFamilyMemberRole } from "../../../test/read-family-member-role.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { registerFamilyMemberRoleSubscribers } from "./register-family-member-role-subscribers.js";

describe("family member role subscriber", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const familyId = randomUUID();
  const userId = randomUUID();

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
  });

  const publishJoin = (sourceVersion: number, role: "admin" | "member") =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberAddedV1, { familyId, sourceVersion }, { userId, role }),
    );

  const publishRoleChange = (role: "admin" | "member") =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberUpdatedV1, { familyId }, { userId, role }),
    );

  const publishLeave = (sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberRemovedV1, { familyId, sourceVersion }, { userId }),
    );

  const createBus = (errorSink = createMemoryErrorSink()) => {
    const bus = createEventBus({ pool: db.pool, errorSink, retryDelayMs: () => 0 });
    registerFamilyMemberRoleSubscribers({ eventBus: bus, db: db.db });
    return bus;
  };

  const stored = () => readFamilyMemberRole(db.admin, familyId, userId);

  it("stores the role of a person who joins", async () => {
    const bus = createBus();
    await publishJoin(1, "admin");

    await bus.deliverPending();

    expect(await stored()).toEqual({ source_version: 1, is_admin: true });
  });

  it("follows a role change without touching the source version", async () => {
    const bus = createBus();
    await publishJoin(1, "member");
    await publishRoleChange("admin");
    await bus.deliverPending();
    expect(await stored()).toEqual({ source_version: 1, is_admin: true });

    await publishRoleChange("member");
    await bus.deliverPending();

    expect(await stored()).toEqual({ source_version: 1, is_admin: false });
  });

  it("drops the admin flag when the person leaves", async () => {
    const bus = createBus();
    await publishJoin(1, "admin");
    await publishLeave(2);

    await bus.deliverPending();

    expect(await stored()).toEqual({ source_version: 2, is_admin: false });
  });

  it("ignores a role change for a person with no stored row", async () => {
    const bus = createBus();
    await publishRoleChange("admin");

    await bus.deliverPending();

    expect(await stored()).toBeUndefined();
  });

  it("ignores a repeated delivery and an older join after a leave", async () => {
    const bus = createBus();
    await publishJoin(1, "admin");
    await publishLeave(2);
    await bus.deliverPending();

    await publishJoin(1, "admin");
    await publishLeave(2);
    await bus.deliverPending();

    expect(await stored()).toEqual({ source_version: 2, is_admin: false });
  });

  it("stores a person whose first event is not version 1 as not an admin", async () => {
    const bus = createBus();
    await publishJoin(2, "admin");

    await bus.deliverPending();

    expect(await stored()).toEqual({ source_version: 2, is_admin: false });
  });

  it("halts on a gap and keeps the last stored role", async () => {
    const errorSink = createMemoryErrorSink();
    const bus = createBus(errorSink);
    await publishJoin(1, "admin");
    await bus.deliverPending();

    await publishJoin(3, "member");
    await bus.deliverPending();

    expect(errorSink.list().length).toBeGreaterThan(0);
    expect(await stored()).toEqual({ source_version: 1, is_admin: true });
  });
});
