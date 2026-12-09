// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../../test/types.js";
import type { ActingContext } from "../../../types.js";
import { setLinkContext } from "../../cross-entity-links/set-link-context.js";
import { resolveFileEnds } from "./resolve-file-ends.js";

describe("file link ends", { timeout: 120_000 }, () => {
  let db: RelationsTestDatabase;
  const anna = randomUUID();
  const outsider = randomUUID();
  const withDrive = randomUUID();
  const withoutDrive = randomUUID();
  const driveId = randomUUID();

  beforeAll(async () => {
    db = await startRelationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  });

  beforeEach(async () => {
    await db.reset();
    await db.admin.query(
      `INSERT INTO relations.linkable_file (file_id, family_id, user_id, drive_id, parent_id, is_folder, name, deleted_at, source_version) VALUES
         ($1, NULL, $2, $3, NULL, false, 'Photo.jpg', NULL, 1),
         ($4, NULL, $2, NULL, NULL, false, 'Legacy.pdf', NULL, 1)`,
      [withDrive, anna, driveId, withoutDrive],
    );
  });

  const endsOf = (acting: ActingContext, fileIds: readonly string[]) =>
    db.db.$transaction(async (tx) => {
      await setLinkContext(tx, acting);
      return resolveFileEnds(tx, fileIds);
    });

  it("resolves a live file with its drive id as a listable write end", async () => {
    expect(await endsOf({ userId: anna, familyId: null }, [withDrive])).toEqual([
      {
        entityType: "file",
        entityId: withDrive,
        title: "Photo.jpg",
        access: "write",
        listable: true,
        details: { isFolder: false, driveId },
      },
    ]);
  });

  it("resolves a file without a drive id but marks it not listable", async () => {
    expect(await endsOf({ userId: anna, familyId: null }, [withoutDrive])).toEqual([
      {
        entityType: "file",
        entityId: withoutDrive,
        title: "Legacy.pdf",
        access: "write",
        listable: false,
        details: {},
      },
    ]);
  });

  it("resolves nothing for a stranger", async () => {
    expect(await endsOf({ userId: outsider, familyId: null }, [withDrive, withoutDrive])).toEqual(
      [],
    );
  });
});
