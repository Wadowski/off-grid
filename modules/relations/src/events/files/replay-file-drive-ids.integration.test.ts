// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { fileCreatedV1 } from "@offgrid/contracts";
import { publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import { setLinkContext } from "../../infrastructure/cross-entity-links/set-link-context.js";
import { findVisibleFileTitles } from "../../infrastructure/linkable-entities/find-visible-file-titles.js";
import { replayFileDriveIds } from "./replay-file-drive-ids.js";

describe("replayFileDriveIds", { timeout: 120_000 }, () => {
  let db: RelationsTestDatabase;
  const familyId = randomUUID();
  const userId = randomUUID();
  const fileId = randomUUID();
  const driveId = randomUUID();

  beforeAll(async () => {
    db = await startRelationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query(
      "TRUNCATE outbox.event, outbox.subscriber_cursor, outbox.dead_letter RESTART IDENTITY",
    );
  });

  const filePayload = {
    fileId,
    driveId,
    ownerFamilyId: familyId,
    ownerUserId: null,
    parentId: null,
    isFolder: false,
    name: "Plan.pdf",
    size: 10,
    currentVersionId: null,
    deletedAt: null,
    version: 1,
  };

  const publishFileCreated = () =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, fileCreatedV1, { familyId, sourceVersion: 1 }, filePayload),
    );

  const visibleIds = () =>
    db.db.$transaction(async (tx) => {
      await setLinkContext(tx, { userId, familyId });
      const ends = await findVisibleFileTitles(tx, [{ entityType: "file", entityId: fileId }]);
      return ends.map((end) => end.entityId);
    });

  const storePreMigrationRow = async () => {
    await publishFileCreated();
    await db.admin.query(
      `INSERT INTO relations.linkable_file
         (file_id, family_id, user_id, parent_id, is_folder, name, deleted_at, source_version, drive_id)
       VALUES ($1, $2, NULL, NULL, false, 'Plan.pdf', NULL, 1, NULL)`,
      [fileId, familyId],
    );
  };

  it("hides a file row stored without a drive id and shows it after replay", async () => {
    await storePreMigrationRow();
    expect(await visibleIds()).toEqual([]);

    await replayFileDriveIds(db.db, db.pool);

    expect(await visibleIds()).toEqual([fileId]);
    const row = await db.admin.query(
      "SELECT drive_id FROM relations.linkable_file WHERE file_id = $1",
      [fileId],
    );
    expect(row.rows[0]?.drive_id).toBe(driveId);
  });

  it("keeps a file that already has its drive id when the events are replayed again", async () => {
    await publishFileCreated();
    await replayFileDriveIds(db.db, db.pool);
    await replayFileDriveIds(db.db, db.pool);

    expect(await visibleIds()).toEqual([fileId]);
    const rows = await db.admin.query(
      "SELECT drive_id FROM relations.linkable_file WHERE file_id = $1",
      [fileId],
    );
    expect(rows.rows).toEqual([{ drive_id: driveId }]);
  });
});
