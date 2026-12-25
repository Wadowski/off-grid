// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
  userCreatedV1,
  userProfileUpdatedV1,
  userTimeZoneUpdatedV1,
} from "@offgrid/contracts";
import {
  createEventBus,
  publishOwnedEvent,
  replayEvents,
  withTransaction,
} from "@offgrid/event-bus";
import { familyMembershipSubscriptionOf } from "@offgrid/family-projection";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import { familyMembershipHandler } from "./family-membership-handler.js";
import { registerFamilyMemberSubscribers } from "./register-family-member-subscribers.js";

describe("food family member subscribers", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  const familyId = randomUUID();
  const userId = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const publishJoin = (sourceVersion: number, role: "admin" | "member" = "member") =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberAddedV1, { familyId, sourceVersion }, { userId, role }),
    );

  const publishRole = (role: "admin" | "member") =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberUpdatedV1, { familyId }, { userId, role }),
    );

  const publishLeave = (sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberRemovedV1, { familyId, sourceVersion }, { userId }),
    );

  const publishAccount = (displayName: string) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, userCreatedV1, { userId }, { userId, displayName }),
    );

  const publishRename = (displayName: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        userProfileUpdatedV1,
        { userId, sourceVersion },
        { userId, displayName },
      ),
    );

  const publishTimeZone = (timeZone: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        userTimeZoneUpdatedV1,
        { userId, sourceVersion },
        { userId, timeZone },
      ),
    );

  const deliver = async (errorSink = createMemoryErrorSink()) => {
    const bus = createEventBus({ pool: db.pool, errorSink, retryDelayMs: () => 0 });
    registerFamilyMemberSubscribers({ eventBus: bus, db: db.db });
    await bus.deliverPending();
  };

  const rowOf = async (table: string) => {
    const { rows } = await db.admin.query(`SELECT * FROM food.${table} WHERE user_id = $1`, [
      userId,
    ]);
    return rows[0];
  };

  it("keeps the membership and role of a person", async () => {
    await publishJoin(1);
    await publishRole("admin");

    await deliver();

    expect(await rowOf("family_membership")).toMatchObject({ is_member: true, source_version: 1 });
    expect(await rowOf("family_member_role")).toMatchObject({ is_admin: true });
  });

  it("changes nothing for a repeated or stale membership event", async () => {
    await publishJoin(1, "admin");
    await publishLeave(2);
    await deliver();

    await db.admin.query("TRUNCATE outbox.subscriber_cursor");
    await publishJoin(1);
    await deliver();

    expect(await rowOf("family_membership")).toMatchObject({ is_member: false, source_version: 2 });
    expect(await rowOf("family_member_role")).toMatchObject({ is_admin: false });
  });

  it("rebuilds the membership from the retained events", async () => {
    await publishJoin(1);
    await publishLeave(2);
    await publishJoin(3);
    await deliver();
    const live = await rowOf("family_membership");
    await db.admin.query("TRUNCATE food.family_membership");

    await replayEvents(
      {
        ...familyMembershipSubscriptionOf("food"),
        handler: (event) => familyMembershipHandler(db.db, event),
      },
      { pool: db.pool },
    );

    expect(await rowOf("family_membership")).toEqual(live);
  });

  it("keeps the newest name and leaves the avatar empty", async () => {
    await publishAccount("Sam Smith");
    await publishRename("Sam Jones", 2);
    await deliver();

    await db.admin.query("TRUNCATE outbox.subscriber_cursor");
    await deliver();

    expect(await rowOf("user_directory")).toMatchObject({
      display_name: "Sam Jones",
      avatar_file_id: null,
      source_version: 2,
    });
  });

  it("takes the name from a rename when the account event is gone", async () => {
    await publishRename("Sam Jones", 2);

    await deliver();

    expect(await rowOf("user_directory")).toMatchObject({
      display_name: "Sam Jones",
      avatar_file_id: null,
      source_version: 2,
    });
    const { rows } = await db.admin.query("SELECT event_type FROM outbox.dead_letter");
    expect(rows).toEqual([]);
  });

  it("keeps an avatar when the name changes", async () => {
    const avatarFileId = randomUUID();
    await publishAccount("Sam Smith");
    await deliver();
    await db.admin.query("UPDATE food.user_directory SET avatar_file_id = $1", [avatarFileId]);

    await publishRename("Sam Jones", 2);
    await deliver();

    expect(await rowOf("user_directory")).toMatchObject({ avatar_file_id: avatarFileId });
  });

  it("applies a time zone after a gap and ignores an older one", async () => {
    await publishTimeZone("Europe/Warsaw", 4);
    await publishTimeZone("Europe/London", 3);

    await deliver();

    expect(await rowOf("user_time_zone")).toMatchObject({
      time_zone: "Europe/Warsaw",
      source_version: 4,
    });
  });

  it("moves a time zone that keeps failing to the dead letters", async () => {
    await db.admin.query(
      "ALTER TABLE food.user_time_zone ADD CONSTRAINT refused_zone CHECK (time_zone <> 'Europe/Paris')",
    );
    const errorSink = createMemoryErrorSink();
    await publishTimeZone("Europe/Paris", 1);

    await deliver(errorSink);
    await db.admin.query("ALTER TABLE food.user_time_zone DROP CONSTRAINT refused_zone");

    const { rows } = await db.admin.query("SELECT event_type FROM outbox.dead_letter");
    expect(rows).toEqual([{ event_type: "user-time-zone-updated-v1" }]);
    expect(errorSink.list().length).toBeGreaterThan(0);
  });
});
