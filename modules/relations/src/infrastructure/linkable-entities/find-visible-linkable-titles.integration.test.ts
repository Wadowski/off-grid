// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { ModuleTransaction } from "@offgrid/db";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import type { ActingContext, LinkEndpoint } from "../../types.js";
import { setLinkContext } from "../cross-entity-links/set-link-context.js";
import { linkKindAdapters } from "../link-kinds/link-kind-adapters.js";
import { resolveLinkEnds } from "../link-kinds/resolve-link-ends.js";

const resolveTitles = async (
  tx: ModuleTransaction,
  actor: ActingContext,
  endpoints: readonly LinkEndpoint[],
) =>
  (await resolveLinkEnds(linkKindAdapters, tx, actor, endpoints)).map(
    ({ entityType, entityId, title, details }) => ({ entityType, entityId, title, ...details }),
  );

describe("visible linkable titles for file ends", { timeout: 120_000 }, () => {
  let db: RelationsTestDatabase;
  const home = randomUUID();
  const anna = randomUUID();
  const planWeek = randomUUID();
  const trips = randomUUID();
  const photo = randomUUID();

  beforeAll(async () => {
    db = await startRelationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query(
      "INSERT INTO relations.family_member (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, true)",
      [home, anna],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, source_version)
       VALUES ('calendar-event', $1, $2, NULL, 'Plan week', 1)`,
      [planWeek, home],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_file (file_id, family_id, user_id, parent_id, is_folder, name, deleted_at, drive_id, source_version)
       VALUES ($1, $2, NULL, NULL, true, 'Trips', NULL, gen_random_uuid(), 1),
              ($3, $2, NULL, $1, false, 'Photo.jpg', NULL, gen_random_uuid(), 1)`,
      [trips, home, photo],
    );
  });

  const setTrashed = (fileId: string, trashed: boolean) =>
    db.admin.query("UPDATE relations.linkable_file SET deleted_at = $2 WHERE file_id = $1", [
      fileId,
      trashed ? new Date("2026-12-01T10:00:00.000Z") : null,
    ]);

  const inContext = <Value>(run: (tx: ModuleTransaction) => Promise<Value>) =>
    db.db.$transaction(async (tx) => {
      await setLinkContext(tx, { userId: anna, familyId: home });
      return run(tx);
    });

  const actor = { userId: anna, familyId: home };

  const titleOf = (entityType: "file" | "calendar-event", entityId: string) =>
    inContext(async (tx) => {
      const [end] = await resolveTitles(tx, actor, [{ entityType, entityId }]);
      return end?.title ?? null;
    });

  it("returns the name of a live file and nothing once the file is trashed", async () => {
    expect(await titleOf("file", photo)).toBe("Photo.jpg");

    await setTrashed(photo, true);
    expect(await titleOf("file", photo)).toBeNull();
  });

  it("returns nothing for a file whose ancestor folder is trashed", async () => {
    await setTrashed(trips, true);

    expect(await titleOf("file", photo)).toBeNull();
  });

  it("still returns calendar event titles", async () => {
    expect(await titleOf("calendar-event", planWeek)).toBe("Plan week");
  });

  it("returns titles for a mix of file and calendar ends and omits trashed files", async () => {
    await setTrashed(photo, true);

    const titles = await inContext((tx) =>
      resolveTitles(tx, actor, [
        { entityType: "calendar-event", entityId: planWeek },
        { entityType: "file", entityId: photo },
      ]),
    );

    expect(titles).toEqual([
      { entityType: "calendar-event", entityId: planWeek, title: "Plan week" },
    ]);
  });

  it("returns the file end with its name and drive id when it is live", async () => {
    const titles = await inContext((tx) =>
      resolveTitles(tx, actor, [{ entityType: "file", entityId: photo }]),
    );
    const { rows } = await db.admin.query<{ drive_id: string }>(
      "SELECT drive_id FROM relations.linkable_file WHERE file_id = $1",
      [photo],
    );

    expect(titles).toEqual([
      {
        entityType: "file",
        entityId: photo,
        title: "Photo.jpg",
        isFolder: false,
        driveId: rows[0]?.drive_id,
      },
    ]);
  });

  it("omits a file end whose drive id is not known yet", async () => {
    await db.admin.query("UPDATE relations.linkable_file SET drive_id = NULL WHERE file_id = $1", [
      photo,
    ]);

    const titles = await inContext((tx) =>
      resolveTitles(tx, actor, [{ entityType: "file", entityId: photo }]),
    );

    expect(titles).toEqual([]);
  });
});
