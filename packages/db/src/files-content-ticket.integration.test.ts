// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createHash, randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const hashOf = (label: string): string => createHash("sha256").update(label).digest("hex");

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
const redeemSetting = (hash: string) =>
  `SELECT set_config('app.files_content_ticket_hash', '${hash}', true)`;
const pruneSetting = "SELECT set_config('app.files_content_ticket_prune', 'on', true)";

const insertTicketSql = `INSERT INTO files.content_ticket
  (content_ticket_id, ticket_hash, user_id, file_id, version_id, disposition, single_use, expires_at)
  VALUES ($1, $2, $3, $4, NULL, $5, $6, $7)`;

describe("files content ticket migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;
  const ownerId = randomUUID();
  const otherUserId = randomUUID();
  const fileId = randomUUID();
  const liveHash = hashOf("live");
  const otherHash = hashOf("other");
  const expiredHash = hashOf("expired");
  const future = new Date(Date.now() + 60_000);
  const past = new Date(Date.now() - 60_000);

  beforeAll(async () => {
    db = await startTestDatabase();
    const driveId = randomUUID();
    await db.admin.query(
      "INSERT INTO files.drive (drive_id, user_id, kind, name) VALUES ($1, $2, 'personal', 'Mine')",
      [driveId, ownerId],
    );
    await db.admin.query(
      `INSERT INTO files.file (file_id, drive_id, user_id, name, is_folder, mime_type, size_bytes)
       VALUES ($1, $2, $3, 'a.txt', false, 'text/plain', 0)`,
      [fileId, driveId, ownerId],
    );
    await db.admin.query(insertTicketSql, [
      randomUUID(),
      liveHash,
      ownerId,
      fileId,
      "attachment",
      true,
      future,
    ]);
    await db.admin.query(insertTicketSql, [
      randomUUID(),
      otherHash,
      ownerId,
      fileId,
      "inline",
      false,
      future,
    ]);
    await db.admin.query(insertTicketSql, [
      randomUUID(),
      expiredHash,
      ownerId,
      fileId,
      "inline",
      false,
      past,
    ]);
    app = await db.connectClient();
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("lets only the owning user read the ticket rows through their own setting", async () => {
    const owner = await runWithSettings(
      app,
      [userSetting(ownerId)],
      "SELECT ticket_hash FROM files.content_ticket WHERE file_id = $1",
      [fileId],
    );
    const other = await runWithSettings(
      app,
      [userSetting(otherUserId)],
      "SELECT ticket_hash FROM files.content_ticket WHERE file_id = $1",
      [fileId],
    );

    expect(owner.rowCount).toBe(3);
    expect(other.rowCount).toBe(0);
  });

  it("reads exactly one row by the redeem setting and nothing without it", async () => {
    const redeemed = await runWithSettings(
      app,
      [redeemSetting(liveHash)],
      "SELECT ticket_hash FROM files.content_ticket",
    );
    const unset = await runWithSettings(app, [], "SELECT ticket_hash FROM files.content_ticket");

    expect(redeemed.rows).toEqual([{ ticket_hash: liveHash }]);
    expect(unset.rowCount).toBe(0);
  });

  it("marks only the redeemed row as used", async () => {
    const updated = await runWithSettings(
      app,
      [redeemSetting(liveHash)],
      "UPDATE files.content_ticket SET used_at = now() WHERE ticket_hash = $1",
      [liveHash],
    );
    const otherRowUpdated = await runWithSettings(
      app,
      [redeemSetting(liveHash)],
      "UPDATE files.content_ticket SET used_at = now() WHERE ticket_hash = $1",
      [otherHash],
    );

    expect(updated.rowCount).toBe(1);
    expect(otherRowUpdated.rowCount).toBe(0);
  });

  it("refuses a write to any column but used_at", async () => {
    await expect(
      runWithSettings(
        app,
        [redeemSetting(otherHash)],
        "UPDATE files.content_ticket SET expires_at = now() WHERE ticket_hash = $1",
        [otherHash],
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("deletes only expired rows, and only when the prune setting is on", async () => {
    const withoutSetting = await runWithSettings(
      app,
      [],
      "DELETE FROM files.content_ticket WHERE ticket_hash = $1",
      [expiredHash],
    );
    const withSetting = await runWithSettings(
      app,
      [pruneSetting],
      "DELETE FROM files.content_ticket WHERE ticket_hash = ANY($1)",
      [[expiredHash, liveHash]],
    );

    expect(withoutSetting.rowCount).toBe(0);
    expect(withSetting.rowCount).toBe(1);
  });

  it("removes a ticket with its file", async () => {
    await db.admin.query("DELETE FROM files.file WHERE file_id = $1", [fileId]);
    const { rowCount } = await db.admin.query(
      "SELECT 1 FROM files.content_ticket WHERE file_id = $1",
      [fileId],
    );

    expect(rowCount).toBe(0);
  });
});
