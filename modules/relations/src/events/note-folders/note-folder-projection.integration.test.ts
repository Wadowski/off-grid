// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import type { LinkOwner } from "../../types.js";
import { noteFolderHandler } from "./note-folder-handler.js";

describe("note folder projection", { timeout: 60_000 }, () => {
  let db: RelationsTestDatabase;
  const familyId = randomUUID();
  const folderId = randomUUID();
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
    owner: LinkOwner = { familyId, userId: null },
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
    }) as unknown as Parameters<typeof noteFolderHandler>[1];

  const folderPayload = (overrides: Record<string, unknown> = {}) => ({
    folderId,
    ownerFamilyId: familyId,
    ownerUserId: null,
    parentFolderId: null,
    version: 1,
    ...overrides,
  });

  const created = (sourceVersion: number, overrides = {}, owner?: LinkOwner) =>
    envelope(
      "note-folder-created-v1",
      sourceVersion,
      folderPayload({ ...overrides, version: sourceVersion }),
      owner,
    );

  const updated = (sourceVersion: number, overrides: Record<string, unknown> = {}) =>
    envelope(
      "note-folder-updated-v1",
      sourceVersion,
      folderPayload({ deletedAt: null, ...overrides, version: sourceVersion }),
    );

  const removed = (sourceVersion: number, occurredAt?: string) =>
    envelope(
      "note-folder-removed-v1",
      sourceVersion,
      { folderId, ownerFamilyId: familyId, ownerUserId: null, version: sourceVersion },
      undefined,
      occurredAt,
    );

  const apply = (event: Parameters<typeof noteFolderHandler>[1]) => noteFolderHandler(db.db, event);

  const stored = async () => {
    const { rows } = await db.admin.query<{
      parent_id: string | null;
      deleted_at: Date | null;
      source_version: number;
      family_id: string | null;
      user_id: string | null;
    }>(
      "SELECT parent_id, deleted_at, source_version, family_id, user_id FROM relations.linkable_container WHERE entity_type = 'note' AND container_id = $1",
      [folderId],
    );
    return rows[0];
  };

  it("stores a created folder with its parent and owner", async () => {
    await apply(created(1, { parentFolderId: parentId }));

    expect(await stored()).toEqual({
      parent_id: parentId,
      deleted_at: null,
      source_version: 1,
      family_id: familyId,
      user_id: null,
    });
  });

  it("stores a personal folder under its user", async () => {
    const userId = randomUUID();
    await apply(
      created(1, { ownerFamilyId: null, ownerUserId: userId }, { familyId: null, userId }),
    );

    expect(await stored()).toMatchObject({ family_id: null, user_id: userId });
  });

  it("refuses a first sight of a folder above version 1 as an out-of-order change", async () => {
    await expect(apply(updated(2))).rejects.toThrow(/arrived before an earlier change/);
    expect(await stored()).toBeUndefined();
  });

  it("trashes and restores a folder through updates", async () => {
    await apply(created(1));
    await apply(updated(2, { deletedAt: "2026-12-02T10:00:00.000Z" }));

    expect(await stored()).toMatchObject({
      source_version: 2,
      deleted_at: new Date("2026-12-02T10:00:00.000Z"),
    });

    await apply(updated(3, { deletedAt: null }));

    expect(await stored()).toMatchObject({ deleted_at: null, source_version: 3 });
  });

  it("moves a folder under another parent", async () => {
    await apply(created(1));
    await apply(updated(2, { parentFolderId: parentId }));

    expect(await stored()).toMatchObject({ parent_id: parentId, source_version: 2 });
  });

  it("ignores a redelivery of the stored version and an older version", async () => {
    await apply(created(1));
    await apply(updated(2, { deletedAt: "2026-12-02T10:00:00.000Z" }));
    await apply(updated(2, { deletedAt: null }));
    await apply(created(1));

    expect(await stored()).toMatchObject({ source_version: 2 });
    expect((await stored())?.deleted_at).toEqual(new Date("2026-12-02T10:00:00.000Z"));
  });

  it("halts on a gap in the folder versions", async () => {
    await apply(created(1));

    await expect(apply(updated(3))).rejects.toThrow(/arrived before an earlier change/);
    expect(await stored()).toMatchObject({ source_version: 1 });
  });

  it("keeps a tombstone at the removal time and version", async () => {
    await apply(created(1));
    await apply(removed(2, "2026-12-03T08:30:00.000Z"));

    expect(await stored()).toMatchObject({
      source_version: 2,
      deleted_at: new Date("2026-12-03T08:30:00.000Z"),
    });
  });

  it("writes nothing when a folder with no row is removed", async () => {
    await apply(removed(2));

    expect(await stored()).toBeUndefined();
  });

  it("ignores a late update that arrives after the tombstone", async () => {
    await apply(created(1));
    await apply(removed(2, "2026-12-03T08:30:00.000Z"));
    await apply(updated(2, { deletedAt: null }));

    expect(await stored()).toMatchObject({
      source_version: 2,
      deleted_at: new Date("2026-12-03T08:30:00.000Z"),
    });
  });
});
