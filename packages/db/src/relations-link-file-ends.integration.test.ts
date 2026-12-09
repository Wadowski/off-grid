// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

describe("relations link file ends migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;

  const familyHome = randomUUID();
  const anna = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("accepts a link whose end is a file", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, family_id, user_id, created_by)
         VALUES ($1, 'file', $2, 'calendar-event', $3, $4, NULL, $5)`,
        [randomUUID(), randomUUID(), randomUUID(), familyHome, anna],
      ),
    ).resolves.toBeDefined();
  });

  it("accepts a link whose target is a file", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, family_id, user_id, created_by)
         VALUES ($1, 'calendar-event', $2, 'file', $3, NULL, $4, $4)`,
        [randomUUID(), randomUUID(), randomUUID(), anna],
      ),
    ).resolves.toBeDefined();
  });

  it("still rejects an end of a malformed type", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, family_id, user_id, created_by)
         VALUES ($1, 'Bad Type', $2, 'calendar-event', $3, $4, NULL, $5)`,
        [randomUUID(), randomUUID(), randomUUID(), familyHome, anna],
      ),
    ).rejects.toThrow();
  });

  it("still refuses a file linked to itself", async () => {
    const fileId = randomUUID();
    await expect(
      db.admin.query(
        `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, family_id, user_id, created_by)
         VALUES ($1, 'file', $2, 'file', $2, $3, NULL, $4)`,
        [randomUUID(), fileId, familyHome, anna],
      ),
    ).rejects.toThrow();
  });
});
