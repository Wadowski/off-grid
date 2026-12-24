// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration } from "../test/apply-migration.js";
import { applyMigrationsBefore } from "../test/apply-migrations-before.js";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const MIGRATION_NAME = "20270103000100_calendar_time_zone_version";

describe("calendar time zone version migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;

  beforeAll(async () => {
    db = await startTestDatabase({ migrate: false });
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("starts a time zone that was set before at version 1", async () => {
    const userId = randomUUID();
    await applyMigrationsBefore(db, MIGRATION_NAME);
    await db.migrator.query(
      "INSERT INTO calendar.user_time_zone (user_id, time_zone) VALUES ($1, 'Europe/Warsaw')",
      [userId],
    );

    await applyMigration(db, MIGRATION_NAME);

    const { rows } = await db.admin.query(
      "SELECT time_zone, version FROM calendar.user_time_zone WHERE user_id = $1",
      [userId],
    );
    expect(rows).toEqual([{ time_zone: "Europe/Warsaw", version: 1 }]);
  });
});
