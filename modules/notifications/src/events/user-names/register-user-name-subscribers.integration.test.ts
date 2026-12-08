// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { userCreatedV1, userProfileUpdatedV1 } from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { startNotificationsTestDatabase } from "../../../test/start-notifications-test-database.js";
import type { NotificationsTestDatabase } from "../../../test/types.js";
import { registerUserNameSubscribers } from "./register-user-name-subscribers.js";

describe("user name subscribers", { timeout: 60_000 }, () => {
  let db: NotificationsTestDatabase;
  const userId = randomUUID();

  beforeAll(async () => {
    db = await startNotificationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const created = (sourceVersion: number, displayName: string) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, userCreatedV1, { userId, sourceVersion }, { userId, displayName }),
    );

  const renamed = (sourceVersion: number, displayName: string) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        userProfileUpdatedV1,
        { userId, sourceVersion },
        { userId, displayName },
      ),
    );

  const deliver = async (errorSink = createMemoryErrorSink()): Promise<void> => {
    const bus = createEventBus({ pool: db.pool, errorSink, retryDelayMs: () => 0 });
    registerUserNameSubscribers({
      eventBus: bus,
      db: db.db,
      logger: { error: vi.fn() } as never,
      currentUserId: () => null,
      verifySession: async () => null,
    });
    await bus.deliverPending();
  };

  const stored = async () => {
    const { rows } = await db.admin.query<{ display_name: string; source_version: number }>(
      "SELECT display_name, source_version FROM notifications.user_name WHERE user_id = $1",
      [userId],
    );
    return rows[0];
  };

  it("stores the name of a new account and follows a rename", async () => {
    await created(1, "Anna");
    await renamed(2, "Anna K");

    await deliver();

    expect(await stored()).toEqual({ display_name: "Anna K", source_version: 2 });
  });

  it("ignores a repeated and an older delivery", async () => {
    await created(1, "Anna");
    await renamed(2, "Anna K");
    await deliver();
    await renamed(1, "Old");
    await deliver();

    expect(await stored()).toEqual({ display_name: "Anna K", source_version: 2 });
  });

  it("halts on a gap and records the error", async () => {
    const errorSink = createMemoryErrorSink();
    await created(1, "Anna");
    await deliver(errorSink);
    await renamed(3, "Skipped");

    await deliver(errorSink);

    expect(errorSink.list().length).toBeGreaterThan(0);
    expect(await stored()).toEqual({ display_name: "Anna", source_version: 1 });
  });
});
