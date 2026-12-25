// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const RLS_VIOLATION = /row-level security/;

describe("calendar source audience migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;
  const familyId = randomUUID();
  const otherFamilyId = randomUUID();

  const actAsFamily = async (actingFamilyId: string, sql: string, values: unknown[] = []) => {
    await app.query("BEGIN");
    try {
      await app.query("SELECT set_config('app.family_id', $1, true)", [actingFamilyId]);
      const result = await app.query(sql, values);
      await app.query("COMMIT");
      return result;
    } catch (error) {
      await app.query("ROLLBACK");
      throw error;
    }
  };

  const insertAudience = (actingFamilyId: string, ownerFamilyId: string) =>
    actAsFamily(
      actingFamilyId,
      `INSERT INTO calendar.source_audience (source_type, source_id, family_id, user_ids, source_version)
       VALUES ('food-meal-plan-item', $1, $2, $3, 1)`,
      [randomUUID(), ownerFamilyId, [randomUUID()]],
    );

  const insertDeparture = (actingFamilyId: string, ownerFamilyId: string) =>
    actAsFamily(
      actingFamilyId,
      `INSERT INTO calendar.source_departure (family_id, user_id, source_version, is_departed)
       VALUES ($1, $2, 1, true)`,
      [ownerFamilyId, randomUUID()],
    );

  const rowsSeenBy = async (actingFamilyId: string, table: string) =>
    (await actAsFamily(actingFamilyId, `SELECT 1 FROM ${table}`)).rowCount;

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
    await insertAudience(familyId, familyId);
    await insertDeparture(familyId, familyId);
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it.each(["calendar.source_audience", "calendar.source_departure"])(
    "shows the rows of %s only inside their family",
    async (table) => {
      expect(await rowsSeenBy(familyId, table)).toBe(1);
      expect(await rowsSeenBy(otherFamilyId, table)).toBe(0);
    },
  );

  it("refuses an audience written for another family", async () => {
    await expect(insertAudience(otherFamilyId, familyId)).rejects.toThrow(RLS_VIOLATION);
  });

  it("refuses a departure written for another family", async () => {
    await expect(insertDeparture(otherFamilyId, familyId)).rejects.toThrow(RLS_VIOLATION);
  });
});
