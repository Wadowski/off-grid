// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import { fileProjectionHandler } from "./file-projection-handler.js";

describe("file projection", { timeout: 60_000 }, () => {
  let db: RelationsTestDatabase;
  const familyId = randomUUID();
  const userId = randomUUID();
  const fileId = randomUUID();
  const driveId = randomUUID();
  const parentId = randomUUID();

  beforeAll(async () => {
    db = await startRelationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const envelope = (
    type: string,
    sourceVersion: number,
    payload: Record<string, unknown>,
    owner: { familyId: string | null; userId: string | null } = { familyId, userId: null },
    occurredAt = "2026-12-01T09:00:00.000Z",
  ) =>
    ({
      id: randomUUID(),
      type,
      version: 1,
      occurredAt,
      traceId: "trace-under-test",
      familyId: owner.familyId,
      userId: owner.userId,
      sourceVersion,
      payload,
    }) as unknown as Parameters<typeof fileProjectionHandler>[1];

  const filePayload = (
    overrides: Partial<{
      name: string;
      parentId: string | null;
      isFolder: boolean;
      deletedAt: string | null;
      version: number;
      fileIdOverride: string;
      driveIdOverride: string;
      owner: { ownerFamilyId: string | null; ownerUserId: string | null };
    }> = {},
  ) => ({
    fileId: overrides.fileIdOverride ?? fileId,
    driveId: overrides.driveIdOverride ?? driveId,
    ...(overrides.owner ?? { ownerFamilyId: familyId, ownerUserId: null }),
    parentId: overrides.parentId ?? null,
    isFolder: overrides.isFolder ?? false,
    name: overrides.name ?? "Photo.jpg",
    size: 10,
    currentVersionId: null,
    deletedAt: overrides.deletedAt ?? null,
    version: overrides.version ?? 1,
  });

  const created = (
    sourceVersion: number,
    overrides = {},
    owner?: { familyId: string | null; userId: string | null },
  ) => envelope("file-created-v1", sourceVersion, filePayload(overrides), owner);

  const updated = (
    sourceVersion: number,
    overrides = {},
    owner?: { familyId: string | null; userId: string | null },
  ) => envelope("file-updated-v1", sourceVersion, filePayload(overrides), owner);

  const removed = (
    sourceVersion: number,
    occurredAt?: string,
    owner?: { familyId: string | null; userId: string | null },
  ) =>
    envelope(
      "file-removed-v1",
      sourceVersion,
      { fileId, driveId, ownerFamilyId: familyId, ownerUserId: null, version: sourceVersion },
      owner,
      occurredAt,
    );

  const apply = (event: Parameters<typeof fileProjectionHandler>[1]) =>
    fileProjectionHandler(db.db, event);

  const stored = async (id = fileId) => {
    const { rows } = await db.admin.query<{
      name: string;
      parent_id: string | null;
      is_folder: boolean;
      deleted_at: Date | null;
      source_version: number;
      family_id: string | null;
      user_id: string | null;
      drive_id: string | null;
    }>(
      "SELECT name, parent_id, is_folder, deleted_at, source_version, family_id, user_id, drive_id FROM relations.linkable_file WHERE file_id = $1",
      [id],
    );
    return rows[0];
  };

  it("stores a created file with its name, parent, folder flag and owner", async () => {
    await apply(created(1, { parentId, name: "Holiday" }));

    expect(await stored()).toEqual({
      name: "Holiday",
      parent_id: parentId,
      is_folder: false,
      deleted_at: null,
      source_version: 1,
      family_id: familyId,
      user_id: null,
      drive_id: driveId,
    });
  });

  it("projects an update from its snapshot when the created event was never projected", async () => {
    await apply(updated(2, { name: "Renamed.jpg", parentId }, { familyId: null, userId }));

    expect(await stored()).toMatchObject({
      name: "Renamed.jpg",
      parent_id: parentId,
      source_version: 2,
      family_id: null,
      user_id: userId,
      drive_id: driveId,
    });
  });

  it("keeps later events flowing after an update arrives before its created event", async () => {
    await apply(updated(2, { name: "Renamed.jpg" }, { familyId: null, userId }));
    await apply(updated(3, { name: "Renamed again.jpg" }, { familyId: null, userId }));

    expect(await stored()).toMatchObject({ name: "Renamed again.jpg", source_version: 3 });
  });

  it("moves the drive id with a file that changes drive", async () => {
    const otherDriveId = randomUUID();
    await apply(created(1));
    await apply(updated(2, { driveIdOverride: otherDriveId }));

    expect(await stored()).toMatchObject({ drive_id: otherDriveId, source_version: 2 });
  });

  it("fills the drive id of a stored file that has none when the same version is delivered again", async () => {
    await db.admin.query(
      `INSERT INTO relations.linkable_file (file_id, family_id, user_id, is_folder, name, source_version)
       VALUES ($1, $2, NULL, false, 'Photo.jpg', 1)`,
      [fileId, familyId],
    );
    await apply(created(1));

    expect(await stored()).toMatchObject({ source_version: 1, drive_id: driveId });
  });

  it("applies an update that renames and moves the file", async () => {
    await apply(created(1));
    await apply(updated(2, { name: "Renamed.jpg", parentId }));

    expect(await stored()).toMatchObject({
      name: "Renamed.jpg",
      parent_id: parentId,
      source_version: 2,
    });
  });

  it("sets deleted_at on trash and clears it on restore", async () => {
    await apply(created(1));
    await apply(updated(2, { deletedAt: "2026-12-01T10:00:00.000Z" }));
    expect((await stored())?.deleted_at?.toISOString()).toBe("2026-12-01T10:00:00.000Z");

    await apply(updated(3, { deletedAt: null }));
    expect(await stored()).toMatchObject({ deleted_at: null, source_version: 3 });
  });

  it("ignores the same event delivered twice", async () => {
    await apply(created(1, { name: "Photo.jpg" }));
    await apply(created(1, { name: "Photo.jpg" }));

    expect(await stored()).toMatchObject({ name: "Photo.jpg", source_version: 1 });
  });

  it("ignores a stale update that arrives after a newer one", async () => {
    await apply(created(1));
    await apply(updated(2, { name: "Newer.jpg" }));
    await apply(updated(2, { name: "Older.jpg" }));

    expect(await stored()).toMatchObject({ name: "Newer.jpg", source_version: 2 });
  });

  it("refuses an update that arrives before an earlier change", async () => {
    await apply(created(1));

    await expect(apply(updated(3, { name: "Gap.jpg" }))).rejects.toThrow(
      "arrived before an earlier change",
    );
    expect(await stored()).toMatchObject({ name: "Photo.jpg", source_version: 1 });
  });

  it("keeps a removed file as a tombstone dated at the removal", async () => {
    await apply(created(1));
    await apply(removed(2, "2026-12-01T11:00:00.000Z"));

    expect(await stored()).toMatchObject({ source_version: 2 });
    expect((await stored())?.deleted_at?.toISOString()).toBe("2026-12-01T11:00:00.000Z");
  });

  it("does not revive a removed file on a late create or update", async () => {
    await apply(created(1));
    await apply(removed(2));
    await apply(created(1));
    await apply(updated(1, { name: "Late.jpg" }));

    expect(await stored()).toMatchObject({ name: "Photo.jpg", source_version: 2 });
    expect((await stored())?.deleted_at).not.toBeNull();
  });

  it("writes nothing when a removal arrives for a file it has never seen", async () => {
    await expect(apply(removed(2))).resolves.toBeUndefined();

    expect(await stored()).toBeUndefined();
  });

  it("stores a personal file under its owning user", async () => {
    await apply(created(1, {}, { familyId: null, userId }));

    expect(await stored()).toMatchObject({ family_id: null, user_id: userId });
  });

  it("stores a child whose parent row is not yet present", async () => {
    await apply(created(1, { parentId: randomUUID(), name: "Child.jpg" }));

    expect(await stored()).toMatchObject({ name: "Child.jpg" });
  });

  it("rebuilds the same projection when the events are replayed from the start", async () => {
    const replay = [
      created(1, { name: "Photo.jpg" }),
      updated(2, { name: "Renamed.jpg", deletedAt: "2026-12-01T10:00:00.000Z" }),
      removed(3, "2026-12-01T11:00:00.000Z"),
    ];
    for (const event of replay) {
      await apply(event);
    }
    const afterFirstPass = await stored();
    for (const event of replay) {
      await apply(event);
    }

    expect(await stored()).toEqual(afterFirstPass);
    expect(afterFirstPass).toMatchObject({ name: "Renamed.jpg", source_version: 3 });
  });

  it("ignores duplicate and stale events in a mixed sequence", async () => {
    await apply(created(1));
    await apply(updated(2, { name: "Two.jpg" }));
    await apply(created(1));
    await apply(updated(2, { name: "Two.jpg" }));

    expect(await stored()).toMatchObject({ name: "Two.jpg", source_version: 2 });
  });
});
