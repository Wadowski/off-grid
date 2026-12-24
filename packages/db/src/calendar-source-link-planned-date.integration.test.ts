// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration } from "../test/apply-migration.js";
import { applyMigrationsBefore } from "../test/apply-migrations-before.js";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const MIGRATION_NAME = "20270102000000_calendar_source_link_planned_date";

const seedLink = (
  db: TestDatabase,
  link: { sourceId: string; subKey: string; userId: string; startsAt: string },
) =>
  db.admin.query(
    `INSERT INTO calendar.source_link
       (source_type, source_id, sub_key, user_id, event_id, calendar_id, title, starts_at, ends_at, source_version)
     VALUES ('food-meal-plan-item', $1, $2, $3, $4, $5, 'Porridge', $6::timestamptz, $6::timestamptz + interval '30 minutes', 1)`,
    [link.sourceId, link.subKey, link.userId, randomUUID(), randomUUID(), link.startsAt],
  );

const plannedDatesOf = async (db: TestDatabase, sourceId: string) => {
  const { rows } = await db.admin.query<{ sub_key: string; planned_date: string | null }>(
    "SELECT sub_key, planned_date::text FROM calendar.source_link WHERE source_id = $1 ORDER BY sub_key",
    [sourceId],
  );
  return rows;
};

describe("calendar source link planned date migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;

  beforeAll(async () => {
    db = await startTestDatabase({ migrate: false });
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("gives meal and prep links the local day of their meal", async () => {
    await applyMigrationsBefore(db, MIGRATION_NAME);
    const userInAuckland = randomUUID();
    const userWithoutZone = randomUUID();
    const aucklandSource = randomUUID();
    const utcSource = randomUUID();
    await db.admin.query(
      "INSERT INTO calendar.user_time_zone (user_id, time_zone) VALUES ($1, 'Pacific/Auckland')",
      [userInAuckland],
    );
    await seedLink(db, {
      sourceId: aucklandSource,
      subKey: "meal",
      userId: userInAuckland,
      startsAt: "2026-03-01T19:00:00Z",
    });
    await seedLink(db, {
      sourceId: aucklandSource,
      subKey: "prep:version:1",
      userId: userInAuckland,
      startsAt: "2026-02-27T19:00:00Z",
    });
    await seedLink(db, {
      sourceId: utcSource,
      subKey: "meal",
      userId: userWithoutZone,
      startsAt: "2026-03-01T19:00:00Z",
    });

    await applyMigration(db, MIGRATION_NAME);

    expect(await plannedDatesOf(db, aucklandSource)).toEqual([
      { sub_key: "meal", planned_date: "2026-03-02" },
      { sub_key: "prep:version:1", planned_date: "2026-03-02" },
    ]);
    expect(await plannedDatesOf(db, utcSource)).toEqual([
      { sub_key: "meal", planned_date: "2026-03-01" },
    ]);
  });
});
