// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedDrive } from "../../../test/seed-drive.js";
import { seedFamilyDrive } from "../../../test/family-membership.js";
import { seedFolder } from "../../../test/seed-folder.js";
import { seedRegularFile } from "../../../test/seed-regular-file.js";
import { startFilesTestDatabase } from "../../../test/start-files-test-database.js";
import type { FilesTestDatabase, SeedOwner } from "../../../test/types.js";
import type { FileSearchCursor, FileSearchPage } from "../../types.js";
import { searchFiles } from "./search-files.js";

describe("searchFiles", { timeout: 60_000 }, () => {
  let db: FilesTestDatabase;
  const familyA = randomUUID();
  const anna = randomUUID();
  const ben = randomUUID();
  const annaOwner: SeedOwner = { userId: anna, familyId: null };
  const benOwner: SeedOwner = { userId: ben, familyId: null };

  beforeAll(async () => {
    db = await startFilesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query(
      "INSERT INTO files.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, true)",
      [familyA, anna],
    );
  });

  const seedFile = (
    driveId: string,
    owner: SeedOwner,
    name: string,
    parentId: string | null = null,
    trashed = false,
  ) =>
    seedRegularFile(db.admin, {
      driveId,
      owner,
      parentId,
      name,
      sizeBytes: 10,
      createdByUserId: owner.userId ?? anna,
      trashed,
    });

  const search = (
    userId: string,
    driveIds: readonly string[],
    q: string,
    limit = 25,
    cursor: FileSearchCursor | null = null,
  ): Promise<FileSearchPage> => searchFiles(db.db, userId, { q, driveIds, cursor, limit });

  const namesOf = (page: FileSearchPage) => page.records.map((record) => record.name);

  it("finds live files by name, case-insensitively, across the given drives", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    await seedFile(driveId, annaOwner, "Plan.pdf");
    await seedFile(driveId, annaOwner, "Notes.txt");

    const page = await search(anna, [driveId], "plan");

    expect(namesOf(page)).toEqual(["Plan.pdf"]);
    expect(page.nextCursor).toBeNull();
  });

  it("returns no files when no drive is given", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    await seedFile(driveId, annaOwner, "Plan.pdf");

    expect(namesOf(await search(anna, [], "plan"))).toEqual([]);
  });

  it("does not return trashed files, folders, or files below a trashed folder", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    await seedFile(driveId, annaOwner, "Plan old.txt", null, true);
    await seedFolder(db.admin, { driveId, owner: annaOwner, parentId: null, name: "Plan folder" });
    const archiveId = await seedFolder(db.admin, {
      driveId,
      owner: annaOwner,
      parentId: null,
      name: "Archive",
      trashed: true,
    });
    await seedFile(driveId, annaOwner, "Plan inside.txt", archiveId);
    await seedFile(driveId, annaOwner, "Plan live.txt");

    expect(namesOf(await search(anna, [driveId], "plan"))).toEqual(["Plan live.txt"]);
  });

  it("does not return a file below a folder that is in the trash", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const outerId = await seedFolder(db.admin, {
      driveId,
      owner: annaOwner,
      parentId: null,
      name: "Outer",
    });
    const innerId = await seedFolder(db.admin, {
      driveId,
      owner: annaOwner,
      parentId: outerId,
      name: "Inner",
    });
    await seedFile(driveId, annaOwner, "Plan deep.txt", innerId);
    await db.admin.query("UPDATE files.file SET deleted_at = now() WHERE file_id = $1", [outerId]);

    expect(namesOf(await search(anna, [driveId], "plan"))).toEqual([]);
  });

  it("escapes the LIKE wildcards in the query", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    await seedFile(driveId, annaOwner, "50%_off.txt");
    await seedFile(driveId, annaOwner, "5000 offer.txt");

    expect(namesOf(await search(anna, [driveId], "%"))).toEqual(["50%_off.txt"]);
    expect(namesOf(await search(anna, [driveId], "_"))).toEqual(["50%_off.txt"]);
    expect(namesOf(await search(anna, [driveId], "0%"))).toEqual(["50%_off.txt"]);
  });

  it("pages through the matches with a cursor without repeats or gaps", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const names = ["Page 01.txt", "Page 02.txt", "Page 03.txt", "Page 04.txt", "Page 05.txt"];
    for (const name of names) {
      await seedFile(driveId, annaOwner, name);
    }
    const seen: string[] = [];
    let cursor: FileSearchCursor | null = null;
    for (let step = 0; step < 10; step += 1) {
      const page = await search(anna, [driveId], "page", 2, cursor);
      seen.push(...namesOf(page));
      cursor = page.nextCursor;
      if (cursor === null) {
        break;
      }
    }

    expect(seen).toEqual(names);
  });

  it("skips hidden matches while filling a page, so the cursor still advances", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const archiveId = await seedFolder(db.admin, {
      driveId,
      owner: annaOwner,
      parentId: null,
      name: "Archive",
      trashed: true,
    });
    await seedFile(driveId, annaOwner, "Hidden 1.txt", archiveId);
    await seedFile(driveId, annaOwner, "Hidden 2.txt", archiveId);
    await seedFile(driveId, annaOwner, "Hidden 3.txt", archiveId);
    await seedFile(driveId, annaOwner, "Hidden 4.txt");
    await seedFile(driveId, annaOwner, "Hidden 5.txt");

    const first = await search(anna, [driveId], "hidden", 1);
    const second = await search(anna, [driveId], "hidden", 1, first.nextCursor);

    expect(namesOf(first)).toEqual(["Hidden 4.txt"]);
    expect(first.nextCursor).not.toBeNull();
    expect(namesOf(second)).toEqual(["Hidden 5.txt"]);
    expect(second.nextCursor).toBeNull();
  });

  it("does not return another person's personal files or a family drive the person is not in", async () => {
    const annaDrive = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const benDrive = await seedDrive(db.admin, { owner: benOwner, name: "Personal" });
    await seedFile(benDrive, benOwner, "Plan secret.txt");
    const familyDrive = await seedFamilyDrive(db.admin, familyA, "Plan family");

    expect(namesOf(await search(anna, [benDrive], "plan"))).toEqual([]);
    expect(namesOf(await search(ben, [familyDrive.driveId], "plan"))).toEqual([]);
    expect(namesOf(await search(anna, [annaDrive, familyDrive.driveId], "plan"))).toEqual([
      "Plan family.txt",
    ]);
  });

  it("searches only the drives it is given", async () => {
    const annaDrive = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    await seedFile(annaDrive, annaOwner, "Plan mine.txt");
    const familyDrive = await seedFamilyDrive(db.admin, familyA, "Plan family");

    expect(namesOf(await search(anna, [annaDrive], "plan"))).toEqual(["Plan mine.txt"]);
    expect(namesOf(await search(anna, [familyDrive.driveId], "plan"))).toEqual(["Plan family.txt"]);
  });
});
