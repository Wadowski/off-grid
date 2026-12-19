// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import type { LinkOwner } from "../../types.js";
import { listProjectionHandler } from "./list-projection-handler.js";

describe("list projection", { timeout: 60_000 }, () => {
  let db: RelationsTestDatabase;
  const familyId = randomUUID();
  const userId = randomUUID();
  const listId = randomUUID();
  const eventId = randomUUID();
  const linkId = randomUUID();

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
    }) as unknown as Parameters<typeof listProjectionHandler>[1];

  const listPayload = (overrides: Record<string, unknown> = {}) => ({
    listId,
    ownerFamilyId: familyId,
    ownerUserId: null,
    listType: "shopping",
    title: "Groceries",
    version: 1,
    ...overrides,
  });

  const created = (sourceVersion: number, overrides = {}, owner?: LinkOwner) =>
    envelope("list-created-v1", sourceVersion, listPayload(overrides), owner);

  const updated = (sourceVersion: number, overrides: Record<string, unknown> = {}) =>
    envelope("list-updated-v1", sourceVersion, {
      ...listPayload(overrides),
      archived: false,
      deletedAt: overrides.deletedAt ?? null,
    });

  const removed = (sourceVersion: number, occurredAt?: string, owner?: LinkOwner) =>
    envelope(
      "list-removed-v1",
      sourceVersion,
      { listId, ownerFamilyId: familyId, ownerUserId: null, version: sourceVersion },
      owner,
      occurredAt,
    );

  const apply = (event: Parameters<typeof listProjectionHandler>[1]) =>
    listProjectionHandler(db.db, event);

  const stored = async () => {
    const { rows } = await db.admin.query<{
      title: string;
      container_id: string | null;
      deleted_at: Date | null;
      source_version: number;
      family_id: string | null;
      user_id: string | null;
      links_governed_by_end: boolean;
    }>(
      "SELECT title, container_id, deleted_at, source_version, family_id, user_id, links_governed_by_end FROM relations.linkable_entity WHERE entity_type = 'list' AND entity_id = $1",
      [listId],
    );
    return rows[0];
  };

  it("stores a created list with its title and owner, in no container, governing its links", async () => {
    await apply(created(1));

    expect(await stored()).toEqual({
      title: "Groceries",
      container_id: null,
      deleted_at: null,
      source_version: 1,
      family_id: familyId,
      user_id: null,
      links_governed_by_end: true,
    });
  });

  it("stores an empty title", async () => {
    await apply(created(1, { title: "" }));

    expect(await stored()).toMatchObject({ title: "" });
  });

  it("stores a personal list under its user", async () => {
    await apply(
      created(1, { ownerFamilyId: null, ownerUserId: userId }, { familyId: null, userId }),
    );

    expect(await stored()).toMatchObject({ family_id: null, user_id: userId });
  });

  it("refuses a first sight of a list above version 1 as an out-of-order change", async () => {
    await expect(apply(updated(2, { title: "Late" }))).rejects.toThrow(
      /arrived before an earlier change/,
    );
    expect(await stored()).toBeUndefined();
  });

  it("applies a newer version, and ignores a redelivery and an older version", async () => {
    await apply(created(1));
    await apply(updated(2, { title: "Renamed" }));
    await apply(updated(2, { title: "Redelivered" }));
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

  it("moves a list to trash and restores it", async () => {
    await apply(created(1));
    await apply(updated(2, { deletedAt: "2026-12-02T10:00:00.000Z" }));

    expect((await stored())?.deleted_at).toEqual(new Date("2026-12-02T10:00:00.000Z"));

    await apply(updated(3, { deletedAt: null }));

    expect(await stored()).toMatchObject({ deleted_at: null, source_version: 3 });
  });

  it("keeps a tombstone at the removal time and version when a list is removed", async () => {
    await apply(created(1));
    await apply(removed(2, "2026-12-03T08:30:00.000Z"));

    expect(await stored()).toMatchObject({
      source_version: 2,
      deleted_at: new Date("2026-12-03T08:30:00.000Z"),
    });
  });

  it("writes nothing when a list with no row is removed", async () => {
    await apply(removed(2));

    expect(await stored()).toBeUndefined();
  });

  it("ignores a late update that arrives after the tombstone", async () => {
    await apply(created(1));
    await apply(removed(2, "2026-12-03T08:30:00.000Z"));
    await apply(updated(2, { title: "Too late" }));

    expect(await stored()).toMatchObject({ title: "Groceries", source_version: 2 });
  });

  it("deletes the links of a removed list", async () => {
    await apply(
      created(1, { ownerFamilyId: null, ownerUserId: userId }, { familyId: null, userId }),
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, user_id, title, source_version)
       VALUES ('calendar-event', $1, $2, 'Dinner', 1)`,
      [eventId, userId],
    );
    await db.admin.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, user_id, created_by)
       VALUES ($1, 'list', $2, 'calendar-event', $3, $4, $4)`,
      [linkId, listId, eventId, userId],
    );

    await apply(removed(2, undefined, { familyId: null, userId }));

    const { rows } = await db.admin.query(
      "SELECT link_id FROM relations.cross_entity_link WHERE link_id = $1",
      [linkId],
    );
    expect(rows).toEqual([]);
  });
});
