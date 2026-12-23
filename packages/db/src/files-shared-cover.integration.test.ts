// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedFamilyFile } from "../test/family-membership.js";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const runWithSettings = async (
  client: Client,
  settings: readonly string[],
  sql: string,
  params: unknown[] = [],
) => {
  await client.query("BEGIN");
  try {
    for (const setting of settings) {
      await client.query(setting);
    }
    const { rows, rowCount } = await client.query(sql, params);
    await client.query("COMMIT");
    return { rows, rowCount: rowCount ?? 0 };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

const userSetting = (userId: string) => `SELECT set_config('app.user_id', '${userId}', true)`;
const lookupSetting = (fileId: string) =>
  `SELECT set_config('app.files_shared_cover_file_id', '${fileId}', true)`;

const insertShareSql = `INSERT INTO files.shared_cover
  (meal_id, meal_version_number, source_version, user_id, file_id, version_id)
  VALUES ($1, 1, 1, $2, $3, $4)`;

describe("files shared cover migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;
  const publisherId = randomUUID();
  const strangerId = randomUUID();
  let cover: { fileId: string; versionId: string };
  let otherCover: { fileId: string; versionId: string };

  beforeAll(async () => {
    db = await startTestDatabase();
    cover = await seedFamilyFile(db, randomUUID());
    otherCover = await seedFamilyFile(db, randomUUID());
    for (const file of [cover, otherCover]) {
      await db.admin.query(insertShareSql, [
        randomUUID(),
        publisherId,
        file.fileId,
        file.versionId,
      ]);
    }
    app = await db.connectClient();
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("starts the meal cover subscriber at the newest event, so older covers stay private", async () => {
    const { rows } = await db.admin.query(
      `SELECT last_sequence = (SELECT COALESCE(max(sequence), 0) FROM outbox.event) AS at_newest
         FROM outbox.subscriber_cursor
        WHERE subscriber = 'files-shared-cover-from-meals'`,
    );

    expect(rows).toEqual([{ at_newest: true }]);
  });

  it("hides a share from another user who has no lookup setting", async () => {
    const stranger = await runWithSettings(
      app,
      [userSetting(strangerId)],
      "SELECT file_id FROM files.shared_cover",
    );
    const publisher = await runWithSettings(
      app,
      [userSetting(publisherId)],
      "SELECT file_id FROM files.shared_cover",
    );

    expect(stranger.rowCount).toBe(0);
    expect(publisher.rowCount).toBe(2);
  });

  it("reads only the rows of the looked up file and no file rows", async () => {
    const settings = [userSetting(strangerId), lookupSetting(cover.fileId)];
    const shares = await runWithSettings(app, settings, "SELECT file_id FROM files.shared_cover");

    expect(shares.rows).toEqual([{ file_id: cover.fileId }]);
    for (const table of ["files.file", "files.file_version", "files.drive"]) {
      const hidden = await runWithSettings(app, settings, `SELECT 1 FROM ${table}`);
      expect(hidden.rowCount).toBe(0);
    }
  });

  it("refuses a share inserted for another user", async () => {
    await expect(
      runWithSettings(app, [userSetting(strangerId)], insertShareSql, [
        randomUUID(),
        publisherId,
        cover.fileId,
        cover.versionId,
      ]),
    ).rejects.toThrow(/row-level security/);
  });

  it("refuses to update a share", async () => {
    await expect(
      runWithSettings(
        app,
        [userSetting(publisherId)],
        "UPDATE files.shared_cover SET shared_at = now()",
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("removes a share with its file version", async () => {
    await db.admin.query("BEGIN");
    await db.admin.query("UPDATE files.file SET current_version_id = NULL WHERE file_id = $1", [
      otherCover.fileId,
    ]);
    await db.admin.query("SET CONSTRAINTS ALL DEFERRED");
    await db.admin.query("DELETE FROM files.file_version WHERE version_id = $1", [
      otherCover.versionId,
    ]);
    const { rowCount } = await db.admin.query(
      "SELECT 1 FROM files.shared_cover WHERE file_id = $1",
      [otherCover.fileId],
    );
    await db.admin.query("ROLLBACK");

    expect(rowCount).toBe(0);
  });
});
