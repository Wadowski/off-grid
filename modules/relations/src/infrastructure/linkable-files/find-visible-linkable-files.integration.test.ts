// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import { fileProjectionHandler } from "../../events/files/file-projection-handler.js";
import { setLinkContext } from "../cross-entity-links/set-link-context.js";
import { findVisibleLinkableFiles } from "./find-visible-linkable-files.js";

describe("findVisibleLinkableFiles", { timeout: 120_000 }, () => {
  let db: RelationsTestDatabase;
  const familyId = randomUUID();
  const userId = randomUUID();
  const folderId = randomUUID();
  const subfolderId = randomUUID();
  const fileId = randomUUID();
  const rootFileId = randomUUID();
  const driveId = randomUUID();

  beforeAll(async () => {
    db = await startRelationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await insertRow(folderId, null, true, "Trips", 1);
    await insertRow(subfolderId, folderId, true, "Spain", 1);
    await insertRow(fileId, subfolderId, false, "Plan.pdf", 1);
    await insertRow(rootFileId, null, false, "Notes.txt", 1);
  });

  const insertRow = async (
    id: string,
    parentId: string | null,
    isFolder: boolean,
    name: string,
    sourceVersion: number,
    deletedAt: string | null = null,
  ) => {
    await db.admin.query(
      `INSERT INTO relations.linkable_file
         (file_id, family_id, user_id, parent_id, is_folder, name, deleted_at, source_version, drive_id)
       VALUES ($1, $2, NULL, $3, $4, $5, $6, $7, $8)`,
      [id, familyId, parentId, isFolder, name, deletedAt, sourceVersion, driveId],
    );
  };

  const insertChain = async (length: number, prefix: string): Promise<string> => {
    let parentId: string | null = null;
    let leafId = "";
    for (let index = length - 1; index >= 0; index -= 1) {
      const id = randomUUID();
      await insertRow(id, parentId, index > 0, `${prefix}-${index}`, 1);
      parentId = id;
      leafId = id;
    }
    return leafId;
  };

  const visible = (ids: readonly string[]) =>
    db.db.$transaction(async (tx) => {
      await setLinkContext(tx, { userId, familyId });
      return findVisibleLinkableFiles(tx, ids);
    });

  const visibleIds = async (ids: readonly string[]) =>
    (await visible(ids)).map((file) => file.fileId);

  const envelope = (type: string, sourceVersion: number, payload: Record<string, unknown>) =>
    ({
      id: randomUUID(),
      type,
      version: 1,
      occurredAt: "2026-12-01T10:00:00.000Z",
      traceId: "trace-under-test",
      familyId,
      userId: null,
      sourceVersion,
      payload,
    }) as unknown as Parameters<typeof fileProjectionHandler>[1];

  const fileUpdate = (
    id: string,
    sourceVersion: number,
    deletedAt: string | null,
    parentId: string | null = null,
    isFolder = false,
  ) =>
    fileProjectionHandler(
      db.db,
      envelope("file-updated-v1", sourceVersion, {
        fileId: id,
        driveId: randomUUID(),
        ownerFamilyId: familyId,
        ownerUserId: null,
        parentId,
        isFolder,
        name: "ignored",
        size: 0,
        currentVersionId: null,
        deletedAt,
        version: sourceVersion,
      }),
    );

  it("shows a file whose row and every ancestor are live", async () => {
    expect(await visible([fileId])).toEqual([
      { fileId, name: "Plan.pdf", isFolder: false, driveId },
    ]);
  });

  it("returns a null drive id for a row stored before the drive id was known", async () => {
    await db.admin.query("UPDATE relations.linkable_file SET drive_id = NULL WHERE file_id = $1", [
      fileId,
    ]);

    expect(await visible([fileId])).toEqual([
      { fileId, name: "Plan.pdf", isFolder: false, driveId: null },
    ]);
  });

  it("hides a file once it is trashed and shows it again after restore", async () => {
    await fileUpdate(fileId, 2, "2026-12-01T10:00:00.000Z", subfolderId);
    expect(await visibleIds([fileId])).toEqual([]);

    await fileUpdate(fileId, 3, null, subfolderId);
    expect(await visibleIds([fileId])).toEqual([fileId]);
  });

  it("hides files at any depth below a trashed folder and shows them again after restore", async () => {
    await fileUpdate(folderId, 2, "2026-12-01T10:00:00.000Z", null, true);
    expect(await visibleIds([fileId, rootFileId])).toEqual([rootFileId]);

    await fileUpdate(folderId, 3, null, null, true);
    expect(await visibleIds([fileId])).toEqual([fileId]);
  });

  it("keeps a restored file hidden while its folder is still trashed", async () => {
    await fileUpdate(folderId, 2, "2026-12-01T10:00:00.000Z", null, true);
    await fileUpdate(fileId, 2, "2026-12-01T10:00:00.000Z", subfolderId);
    await fileUpdate(fileId, 3, null, subfolderId);

    expect(await visibleIds([fileId])).toEqual([]);
  });

  it("hides a file whose parent row is missing and shows it once the parent arrives", async () => {
    const missingParentId = randomUUID();
    const orphanId = randomUUID();
    await insertRow(orphanId, missingParentId, false, "Orphan.doc", 1);
    expect(await visibleIds([orphanId])).toEqual([]);

    await insertRow(missingParentId, null, true, "Arrived", 1);
    expect(await visibleIds([orphanId])).toEqual([orphanId]);
  });

  it("hides a file whose own row is missing", async () => {
    expect(await visibleIds([randomUUID()])).toEqual([]);
  });

  it("hides a file whose row is a removal tombstone", async () => {
    await db.admin.query(
      "UPDATE relations.linkable_file SET deleted_at = now() WHERE file_id = $1",
      [rootFileId],
    );
    expect(await visibleIds([rootFileId])).toEqual([]);
  });

  it("serves a chain of exactly the ancestor cap and hides one that is one level deeper", async () => {
    const atCapLeaf = await insertChain(257, "at-cap");
    const beyondCapLeaf = await insertChain(258, "beyond-cap");

    expect(await visibleIds([atCapLeaf])).toEqual([atCapLeaf]);
    expect(await visibleIds([beyondCapLeaf])).toEqual([]);
  });

  it("hides files whose ancestors form a cycle", async () => {
    const first = randomUUID();
    const second = randomUUID();
    await insertRow(first, second, false, "Loop-a", 1);
    await insertRow(second, first, true, "Loop-b", 1);

    expect(await visibleIds([first])).toEqual([]);
  });
});
