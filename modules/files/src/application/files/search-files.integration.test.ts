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
    includeFolders = false,
  ): Promise<FileSearchPage> =>
    searchFiles(db.db, userId, { q, driveIds, cursor, limit, includeFolders });

  const namesOf = (page: FileSearchPage) => page.hits.map((hit) => hit.record.name);

  const seedNamedFolder = (
    driveId: string,
    owner: SeedOwner,
    name: string,
    parentId: string | null = null,
    trashed = false,
  ) => seedFolder(db.admin, { driveId, owner, parentId, name, trashed });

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

  it("does not return folders unless asked, so the link picker stays files only", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    await seedNamedFolder(driveId, annaOwner, "Plan folder");
    await seedFile(driveId, annaOwner, "Plan.txt");

    expect(namesOf(await search(anna, [driveId], "plan"))).toEqual(["Plan.txt"]);
    expect(namesOf(await search(anna, [driveId], "plan", 25, null, false))).toEqual(["Plan.txt"]);
  });

  it("returns a matching folder as a folder hit with its parent path when asked", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const documentsId = await seedNamedFolder(driveId, annaOwner, "Documents");
    await seedNamedFolder(driveId, annaOwner, "Plan folder", documentsId);

    const page = await search(anna, [driveId], "plan", 25, null, true);

    expect(
      page.hits.map((hit) => ({
        name: hit.record.name,
        isFolder: hit.record.isFolder,
        parentPath: hit.parentPath,
      })),
    ).toEqual([{ name: "Plan folder", isFolder: true, parentPath: ["Documents"] }]);
  });

  it("lists the ancestor folder names of a folder hit, root first", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const documentsId = await seedNamedFolder(driveId, annaOwner, "Documents");
    const travelId = await seedNamedFolder(driveId, annaOwner, "Travel", documentsId);
    await seedNamedFolder(driveId, annaOwner, "Plan folder", travelId);

    const page = await search(anna, [driveId], "plan", 25, null, true);

    expect(page.hits[0]?.parentPath).toEqual(["Documents", "Travel"]);
  });

  it("has an empty parent path for a folder at the drive root", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    await seedNamedFolder(driveId, annaOwner, "Plan folder");

    const page = await search(anna, [driveId], "plan", 25, null, true);

    expect(page.hits[0]?.parentPath).toEqual([]);
  });

  it("does not return a file inside a matching folder because of the folder's name", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const folderId = await seedNamedFolder(driveId, annaOwner, "Plan folder");
    await seedFile(driveId, annaOwner, "Notes.txt", folderId);

    expect(namesOf(await search(anna, [driveId], "plan", 25, null, true))).toEqual(["Plan folder"]);
  });

  it("does not return a trashed folder or the files and folders inside it", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const archiveId = await seedNamedFolder(driveId, annaOwner, "Plan archive", null, true);
    await seedNamedFolder(driveId, annaOwner, "Plan inner", archiveId);
    await seedNamedFolder(driveId, annaOwner, "Plan live");

    expect(namesOf(await search(anna, [driveId], "plan", 25, null, true))).toEqual(["Plan live"]);
  });

  it("does not return a folder below a trashed ancestor", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const outerId = await seedNamedFolder(driveId, annaOwner, "Outer");
    const innerId = await seedNamedFolder(driveId, annaOwner, "Inner", outerId);
    await seedNamedFolder(driveId, annaOwner, "Plan deep", innerId);
    await db.admin.query("UPDATE files.file SET deleted_at = now() WHERE file_id = $1", [outerId]);

    expect(namesOf(await search(anna, [driveId], "plan", 25, null, true))).toEqual([]);
  });

  it("orders folders and files together by name and pages across both", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    await seedFile(driveId, annaOwner, "Page 01.txt");
    await seedNamedFolder(driveId, annaOwner, "Page 02");
    await seedFile(driveId, annaOwner, "Page 03.txt");
    await seedNamedFolder(driveId, annaOwner, "Page 04");
    const names = ["Page 01.txt", "Page 02", "Page 03.txt", "Page 04"];
    const seen: string[] = [];
    let cursor: FileSearchCursor | null = null;
    for (let step = 0; step < 10; step += 1) {
      const page = await search(anna, [driveId], "page", 1, cursor, true);
      seen.push(...namesOf(page));
      cursor = page.nextCursor;
      if (cursor === null) {
        break;
      }
    }

    expect(seen).toEqual(names);
  });

  it("skips hidden folders while filling a page with folders included", async () => {
    const driveId = await seedDrive(db.admin, { owner: annaOwner, name: "Personal" });
    const archiveId = await seedNamedFolder(driveId, annaOwner, "Archive", null, true);
    await seedNamedFolder(driveId, annaOwner, "Hidden 1", archiveId);
    await seedNamedFolder(driveId, annaOwner, "Hidden 2", archiveId);
    await seedNamedFolder(driveId, annaOwner, "Hidden 3");
    await seedFile(driveId, annaOwner, "Hidden 4.txt");

    const first = await search(anna, [driveId], "hidden", 1, null, true);
    const second = await search(anna, [driveId], "hidden", 1, first.nextCursor, true);

    expect(namesOf(first)).toEqual(["Hidden 3"]);
    expect(first.nextCursor).not.toBeNull();
    expect(namesOf(second)).toEqual(["Hidden 4.txt"]);
    expect(second.nextCursor).toBeNull();
  });

  it("does not return a folder in another person's drive, even when asked for folders", async () => {
    const benDrive = await seedDrive(db.admin, { owner: benOwner, name: "Personal" });
    await seedNamedFolder(benDrive, benOwner, "Plan secret");

    expect(namesOf(await search(anna, [benDrive], "plan", 25, null, true))).toEqual([]);
  });
});
