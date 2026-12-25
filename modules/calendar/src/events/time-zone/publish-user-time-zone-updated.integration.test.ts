// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { withUserContext } from "@offgrid/db";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startCalendarTestDatabase } from "../../../test/start-calendar-test-database.js";
import type { CalendarTestDatabase } from "../../../test/types.js";
import { setTimeZone } from "../../application/time-zone/time-zone-settings.js";
import { publishUserTimeZoneUpdated } from "./publish-user-time-zone-updated.js";

describe("publishUserTimeZoneUpdated", { timeout: 60_000 }, () => {
  let db: CalendarTestDatabase;

  beforeAll(async () => {
    db = await startCalendarTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query("TRUNCATE outbox.event");
  });

  const published = async () => {
    const { rows } = await db.admin.query<{
      user_id: string;
      source_version: number;
      payload: unknown;
    }>(
      `SELECT user_id, source_version::int, payload FROM outbox.event
        WHERE type = 'user-time-zone-updated-v1' ORDER BY sequence`,
    );
    return rows;
  };

  it("publishes each saved time zone with a higher source version", async () => {
    const userId = randomUUID();

    await setTimeZone(db.db, userId, "Europe/Warsaw");
    await setTimeZone(db.db, userId, "Europe/London");

    expect(await published()).toEqual([
      { user_id: userId, source_version: 1, payload: { userId, timeZone: "Europe/Warsaw" } },
      { user_id: userId, source_version: 2, payload: { userId, timeZone: "Europe/London" } },
    ]);
  });

  it("is rolled back with the transaction that wrote it", async () => {
    const userId = randomUUID();

    await expect(
      db.db.$transaction(async (tx) => {
        await withUserContext(tx, userId);
        await publishUserTimeZoneUpdated(tx, { userId, timeZone: "UTC", version: 1 });
        throw new Error("rollback");
      }),
    ).rejects.toThrow("rollback");

    expect(await published()).toEqual([]);
  });
});
