// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { userCreatedV1, userProfileUpdatedV1 } from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { registerUserDirectorySubscribers } from "./register-user-directory-subscribers.js";

describe("user directory subscribers", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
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

  const publishCreated = (displayName: string, id = userId) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, userCreatedV1, { userId: id }, { userId: id, displayName }),
    );

  const publishRenamed = (displayName: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        userProfileUpdatedV1,
        { userId, sourceVersion },
        { userId, displayName },
      ),
    );

  const createBus = (errorSink = createMemoryErrorSink()) => {
    const bus = createEventBus({ pool: db.pool, errorSink, retryDelayMs: () => 0 });
    registerUserDirectorySubscribers({ eventBus: bus, db: db.db });
    return bus;
  };

  const stored = async (id = userId) => {
    const { rows } = await db.admin.query(
      "SELECT display_name, active, source_version FROM notes.user_directory WHERE user_id = $1",
      [id],
    );
    return rows[0];
  };

  it("adds an active entry with the display name when an account is created", async () => {
    const bus = createBus();
    await publishCreated("Sam Smith");

    await bus.deliverPending();

    expect(await stored()).toEqual({ display_name: "Sam Smith", active: true, source_version: 1 });
  });

  it("applies a later name change", async () => {
    const bus = createBus();
    await publishCreated("Sam Smith");
    await publishRenamed("Sam Jones", 2);

    await bus.deliverPending();

    expect(await stored()).toEqual({ display_name: "Sam Jones", active: true, source_version: 2 });
  });

  it("keeps one entry per account and does not mix up accounts", async () => {
    const bus = createBus();
    const other = randomUUID();
    await publishCreated("Sam Smith");
    await publishCreated("Alex Doe", other);

    await bus.deliverPending();

    expect((await stored())?.display_name).toBe("Sam Smith");
    expect((await stored(other))?.display_name).toBe("Alex Doe");
  });

  it("ignores a repeated delivery and a change older than the stored one", async () => {
    const bus = createBus();
    await publishCreated("Sam Smith");
    await publishRenamed("Sam Jones", 2);
    await bus.deliverPending();

    await db.admin.query("DELETE FROM outbox.subscriber_cursor");
    await bus.deliverPending();
    await publishRenamed("Old Name", 1);
    await bus.deliverPending();

    expect(await stored()).toEqual({ display_name: "Sam Jones", active: true, source_version: 2 });
  });

  it("stores nothing and records an error when a name change arrives before the account", async () => {
    const errorSink = createMemoryErrorSink();
    const bus = createBus(errorSink);
    await publishRenamed("Sam Jones", 2);

    await bus.deliverPending();

    expect(errorSink.list().length).toBeGreaterThan(0);
    expect(await stored()).toBeUndefined();
  });
});
