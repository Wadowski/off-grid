// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

describe("relations reverse link exists migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;

  const familyHome = randomUUID();
  const anna = randomUUID();
  const outsider = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  const insertLink = (
    client: Client,
    sourceType: string,
    sourceId: string,
    targetType: string,
    targetId: string,
  ) =>
    client.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, family_id, user_id, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, NULL, $7)`,
      [randomUUID(), sourceType, sourceId, targetType, targetId, familyHome, anna],
    );

  const callReverseLinkExists = (
    client: Client,
    sourceType: string,
    sourceId: string,
    targetType: string,
    targetId: string,
  ) =>
    client.query<{ reverse_exists: boolean }>(
      "SELECT relations.reverse_link_exists($1, $2::uuid, $3, $4::uuid) AS reverse_exists",
      [sourceType, sourceId, targetType, targetId],
    );

  it("answers true when a link runs from the target to the source", async () => {
    const eventId = randomUUID();
    const fileId = randomUUID();
    await insertLink(db.admin, "file", fileId, "calendar-event", eventId);

    const result = await callReverseLinkExists(db.admin, "calendar-event", eventId, "file", fileId);
    expect(result.rows).toEqual([{ reverse_exists: true }]);
  });

  it("answers false when only the same direction exists", async () => {
    const eventId = randomUUID();
    const fileId = randomUUID();
    await insertLink(db.admin, "file", fileId, "calendar-event", eventId);

    const result = await callReverseLinkExists(db.admin, "file", fileId, "calendar-event", eventId);
    expect(result.rows).toEqual([{ reverse_exists: false }]);
  });

  it("answers true for a reverse link the caller cannot see through row policies", async () => {
    const eventId = randomUUID();
    const fileId = randomUUID();
    await insertLink(db.admin, "file", fileId, "calendar-event", eventId);

    const appClient = await db.connectClient();
    try {
      await appClient.query("SELECT set_config('app.user_id', $1, true)", [outsider]);
      const visible = await appClient.query(
        "SELECT 1 FROM relations.cross_entity_link WHERE source_id = $1",
        [fileId],
      );
      expect(visible.rows).toEqual([]);
      const result = await callReverseLinkExists(
        appClient,
        "calendar-event",
        eventId,
        "file",
        fileId,
      );
      expect(result.rows).toEqual([{ reverse_exists: true }]);
    } finally {
      await appClient.end();
    }
  });

  it("is executable by the application role and not by PUBLIC", async () => {
    const privileges = await db.admin.query<{ app: boolean; public: boolean }>(
      `SELECT has_function_privilege('offgrid_app', 'relations.reverse_link_exists(text, uuid, text, uuid)', 'EXECUTE') AS app,
              has_function_privilege('public', 'relations.reverse_link_exists(text, uuid, text, uuid)', 'EXECUTE') AS public`,
    );
    expect(privileges.rows).toEqual([{ app: true, public: false }]);
  });

  it("runs as a security definer with a pinned search path", async () => {
    const definition = await db.admin.query<{ security_definer: boolean; config: string[] | null }>(
      `SELECT prosecdef AS security_definer, proconfig AS config
       FROM pg_proc WHERE oid = 'relations.reverse_link_exists(text, uuid, text, uuid)'::regprocedure`,
    );
    expect(definition.rows).toEqual([
      { security_definer: true, config: ["search_path=relations, pg_temp"] },
    ]);
  });
});
