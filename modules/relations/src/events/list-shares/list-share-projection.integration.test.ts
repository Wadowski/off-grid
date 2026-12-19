// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import { listProjectionHandler } from "../lists/list-projection-handler.js";
import type { LinkOwner } from "../../types.js";
import { listShareHandler } from "./list-share-handler.js";

describe("list share projection", { timeout: 60_000 }, () => {
  let db: RelationsTestDatabase;
  const familyId = randomUUID();
  const sharerId = randomUUID();
  const sharee = randomUUID();
  const listId = randomUUID();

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
    }) as unknown as Parameters<typeof listShareHandler>[1];

  const addedPayload = (accessType: string) => ({
    listId,
    ownerFamilyId: familyId,
    ownerUserId: null,
    sharedWithUserId: sharee,
    sharedByUserId: sharerId,
    accessType,
  });

  const added = (sourceVersion: number, accessType = "view") =>
    envelope("list-share-added-v1", sourceVersion, addedPayload(accessType));

  const removed = (sourceVersion: number) =>
    envelope("list-share-removed-v1", sourceVersion, {
      listId,
      ownerFamilyId: familyId,
      ownerUserId: null,
      sharedWithUserId: sharee,
      removedByUserId: sharerId,
      reason: "removed",
    });

  const apply = (event: Parameters<typeof listShareHandler>[1]) => listShareHandler(db.db, event);

  const storedShare = async () => {
    const { rows } = await db.admin.query<{
      access_type: string;
      is_removed: boolean;
      source_version: number;
      family_id: string | null;
      user_id: string | null;
    }>(
      `SELECT access_type, is_removed, source_version, family_id, user_id
         FROM relations.linkable_entity_grant WHERE entity_type = 'list' AND entity_id = $1 AND grantee_user_id = $2`,
      [listId, sharee],
    );
    return rows[0];
  };

  const createList = async () => {
    await listProjectionHandler(
      db.db,
      envelope("list-created-v1", 1, {
        listId,
        ownerFamilyId: familyId,
        ownerUserId: null,
        listType: "shopping",
        title: "Groceries",
        version: 1,
      }) as unknown as Parameters<typeof listProjectionHandler>[1],
    );
  };

  it("stores a share with its access type and the owner", async () => {
    await apply(added(1));

    expect(await storedShare()).toEqual({
      access_type: "view",
      is_removed: false,
      source_version: 1,
      family_id: familyId,
      user_id: null,
    });
  });

  it("applies a level change published with a higher version", async () => {
    await apply(added(1, "view"));
    await apply(added(2, "edit"));

    expect(await storedShare()).toMatchObject({ access_type: "edit", source_version: 2 });
  });

  it("ignores a redelivery of the stored version and an older version", async () => {
    await apply(added(1, "view"));
    await apply(added(2, "edit"));
    await apply(added(2, "view"));
    await apply(added(1, "view"));

    expect(await storedShare()).toMatchObject({ access_type: "edit", source_version: 2 });
  });

  it("halts on a gap in the share versions", async () => {
    await apply(added(1));

    await expect(apply(added(3, "edit"))).rejects.toThrow(/arrived before an earlier change/);
    expect(await storedShare()).toMatchObject({ access_type: "view", source_version: 1 });
  });

  it("keeps a removed share as a tombstone with the removal version", async () => {
    await apply(added(1));
    await apply(removed(1));

    expect(await storedShare()).toMatchObject({ is_removed: true, source_version: 1 });
  });

  it("writes nothing when a share with no row is removed", async () => {
    await apply(removed(1));

    expect(await storedShare()).toBeUndefined();
  });

  it("ignores an add delivered after its removal", async () => {
    await apply(added(1));
    await apply(removed(1));
    await apply(added(1));

    expect(await storedShare()).toMatchObject({ is_removed: true, source_version: 1 });
  });

  it("restores a share added again after a removal, with a higher version", async () => {
    await apply(added(1));
    await apply(removed(1));
    await apply(added(2, "edit"));

    expect(await storedShare()).toMatchObject({
      access_type: "edit",
      is_removed: false,
      source_version: 2,
    });
  });

  it("halts on a removal of a version the share has not reached", async () => {
    await apply(added(1));

    await expect(apply(removed(3))).rejects.toThrow(/arrived before an earlier change/);
    expect(await storedShare()).toMatchObject({ is_removed: false, source_version: 1 });
  });

  it("deletes the shares of a removed list in the same transaction", async () => {
    await createList();
    await apply(added(1));

    await listProjectionHandler(
      db.db,
      envelope("list-removed-v1", 2, {
        listId,
        ownerFamilyId: familyId,
        ownerUserId: null,
        version: 2,
      }) as unknown as Parameters<typeof listProjectionHandler>[1],
    );

    expect(await storedShare()).toBeUndefined();
  });
});
