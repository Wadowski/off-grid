// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import type { LinkOwner } from "../../types.js";
import { noteProjectionHandler } from "./note-projection-handler.js";

describe("note projection", { timeout: 60_000 }, () => {
  let db: RelationsTestDatabase;
  const familyId = randomUUID();
  const userId = randomUUID();
  const noteId = randomUUID();
  const folderId = randomUUID();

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
    }) as unknown as Parameters<typeof noteProjectionHandler>[1];

  const notePayload = (
    overrides: Partial<{
      title: string;
      folderId: string | null;
      deletedAt: string | null;
      ownerFamilyId: string | null;
      ownerUserId: string | null;
    }> = {},
  ) => ({
    noteId,
    ownerFamilyId: familyId,
    ownerUserId: null,
    folderId: null,
    title: "Groceries",
    version: 1,
    ...overrides,
  });

  const created = (sourceVersion: number, overrides = {}, owner?: LinkOwner) =>
    envelope("note-created-v1", sourceVersion, notePayload(overrides), owner);

  const updated = (
    sourceVersion: number,
    overrides: Record<string, unknown> = {},
    owner?: LinkOwner,
  ) =>
    envelope(
      "note-updated-v1",
      sourceVersion,
      {
        ...notePayload(overrides),
        pinned: false,
        archived: false,
        deletedAt: overrides.deletedAt ?? null,
      },
      owner,
    );

  const removed = (sourceVersion: number, occurredAt?: string, owner?: LinkOwner) =>
    envelope(
      "note-removed-v1",
      sourceVersion,
      { noteId, ownerFamilyId: familyId, ownerUserId: null, version: sourceVersion },
      owner,
      occurredAt,
    );

  const apply = (event: Parameters<typeof noteProjectionHandler>[1]) =>
    noteProjectionHandler(db.db, event);

  const stored = async () => {
    const { rows } = await db.admin.query<{
      title: string;
      folder_id: string | null;
      deleted_at: Date | null;
      source_version: number;
      family_id: string | null;
      user_id: string | null;
    }>(
      "SELECT title, container_id AS folder_id, deleted_at, source_version, family_id, user_id FROM relations.linkable_entity WHERE entity_type = 'note' AND entity_id = $1",
      [noteId],
    );
    return rows[0];
  };

  it("stores a created note with its title, folder and owner, and no content", async () => {
    await apply(created(1, { folderId }));

    expect(await stored()).toEqual({
      title: "Groceries",
      folder_id: folderId,
      deleted_at: null,
      source_version: 1,
      family_id: familyId,
      user_id: null,
    });
  });

  it("stores an empty title and a note in no folder", async () => {
    await apply(created(1, { title: "" }));

    expect(await stored()).toMatchObject({ title: "", folder_id: null });
  });

  it("stores a personal note under its user", async () => {
    await apply(
      created(1, { ownerFamilyId: null, ownerUserId: userId }, { familyId: null, userId }),
    );

    expect(await stored()).toMatchObject({ family_id: null, user_id: userId });
  });

  it("refuses a first sight of a note above version 1 as an out-of-order change", async () => {
    await expect(apply(updated(2, { title: "Late" }))).rejects.toThrow(
      /arrived before an earlier change/,
    );
    expect(await stored()).toBeUndefined();
  });

  it("applies a newer version of a stored note", async () => {
    await apply(created(1));
    await apply(updated(2, { title: "Renamed" }));

    expect(await stored()).toMatchObject({ title: "Renamed", source_version: 2 });
  });

  it("ignores a redelivery of the stored version", async () => {
    await apply(created(1));
    await apply(updated(2, { title: "Renamed" }));
    await apply(updated(2, { title: "Redelivered" }));

    expect(await stored()).toMatchObject({ title: "Renamed", source_version: 2 });
  });

  it("ignores a change below the stored version", async () => {
    await apply(created(1));
    await apply(updated(2, { title: "Renamed" }));
    await apply(created(1, { title: "Old" }));

    expect(await stored()).toMatchObject({ title: "Renamed", source_version: 2 });
  });

  it("halts on a gap in the versions and stores nothing from it", async () => {
    await apply(created(1));

    await expect(apply(updated(3, { title: "Skipped" }))).rejects.toThrow(
      /arrived before an earlier change/,
    );
    expect(await stored()).toMatchObject({ title: "Groceries", source_version: 1 });
  });

  it("moves a note to trash and restores it", async () => {
    await apply(created(1));
    await apply(updated(2, { deletedAt: "2026-12-02T10:00:00.000Z" }));

    expect(await stored()).toMatchObject({ source_version: 2 });
    expect((await stored())?.deleted_at).toEqual(new Date("2026-12-02T10:00:00.000Z"));

    await apply(updated(3, { deletedAt: null }));

    expect(await stored()).toMatchObject({ deleted_at: null, source_version: 3 });
  });

  it("keeps a tombstone at the removal time and version when a note is removed", async () => {
    await apply(created(1));
    await apply(removed(2, "2026-12-03T08:30:00.000Z"));

    expect(await stored()).toMatchObject({
      source_version: 2,
      deleted_at: new Date("2026-12-03T08:30:00.000Z"),
    });
  });

  it("writes nothing when a note with no row is removed", async () => {
    await apply(removed(2));

    expect(await stored()).toBeUndefined();
  });

  it("ignores a late update that arrives after the tombstone", async () => {
    await apply(created(1));
    await apply(removed(2, "2026-12-03T08:30:00.000Z"));
    await apply(updated(2, { title: "Too late" }));

    expect(await stored()).toMatchObject({
      title: "Groceries",
      source_version: 2,
      deleted_at: new Date("2026-12-03T08:30:00.000Z"),
    });
  });

  it("ignores a duplicate removal", async () => {
    await apply(created(1));
    await apply(removed(2, "2026-12-03T08:30:00.000Z"));
    await apply(removed(2, "2026-12-04T08:30:00.000Z"));

    expect((await stored())?.deleted_at).toEqual(new Date("2026-12-03T08:30:00.000Z"));
  });
});
