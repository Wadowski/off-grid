// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { createInMemoryFileStorage } from "@offgrid/file-storage";
import type { FileStorage } from "@offgrid/file-storage";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFilesTestApp } from "../../../test/create-files-test-app.js";
import { seedDrive } from "../../../test/seed-drive.js";
import { startFilesTestDatabase } from "../../../test/start-files-test-database.js";
import type { FilesTestDatabase } from "../../../test/types.js";
import { uploadTestFile } from "../../../test/upload-test-file.js";
import { bodyOf } from "../../../test/version-fixtures.js";
import { uploadFileVersion } from "../../application/files/upload-file-version.js";
import { moveFile } from "../../application/files/move-file.js";
import { recordSharedCover } from "../../application/shared-covers/record-shared-cover.js";
import { restoreFile } from "../../application/trash/restore-file.js";
import { trashFile } from "../../application/trash/trash-file.js";

describe("POST /shared-covers/:id/content-tickets", { timeout: 60_000 }, () => {
  let db: FilesTestDatabase;
  let app: FastifyInstance;
  let storage: FileStorage;
  let personalDriveId: string;
  let familyDriveId: string;
  const anna = randomUUID();
  const ben = randomUUID();
  const stranger = randomUUID();
  const familyId = randomUUID();

  beforeAll(async () => {
    db = await startFilesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    storage = createInMemoryFileStorage();
    app = await createFilesTestApp(db, { storage });
    await db.admin.query(
      `INSERT INTO files.family_membership (family_id, user_id, source_version, is_member) VALUES
         ($1, $2, 1, true), ($1, $3, 1, true)`,
      [familyId, anna, ben],
    );
    personalDriveId = await seedDrive(db.admin, {
      owner: { userId: anna, familyId: null },
      name: "Anna",
    });
    familyDriveId = await seedDrive(db.admin, {
      owner: { userId: null, familyId },
      name: "Family",
    });
  });

  afterEach(async () => {
    await app.close();
  });

  const upload = (driveId: string) =>
    uploadTestFile(db, storage, { userId: anna, driveId, name: "Holiday.jpg" });

  const share = (fileId: string, userId = anna) =>
    recordSharedCover(db.db, {
      userId,
      fileId,
      mealId: randomUUID(),
      mealVersionNumber: 1,
      sourceVersion: 1,
    });

  const requestTicket = (fileId: string, userId = stranger) =>
    app.inject({
      method: "POST",
      url: `/shared-covers/${fileId}/content-tickets`,
      headers: { "x-user-id": userId },
    });

  const fetchByTicket = (ticket: string) =>
    app.inject({ method: "GET", url: `/file-content/${ticket}` });

  const ticketOf = async (fileId: string) =>
    (await requestTicket(fileId)).json<{ ticket: string }>().ticket;

  const setMembership = (userId: string, isMember: boolean) =>
    db.admin.query(
      "UPDATE files.family_membership SET is_member = $3 WHERE family_id = $1 AND user_id = $2",
      [familyId, userId, isMember],
    );

  it("serves a shared cover to a stranger under a generic name", async () => {
    const cover = await upload(personalDriveId);
    await share(cover);

    const response = await fetchByTicket(await ticketOf(cover));

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe("cover bytes");
    expect(response.headers["content-disposition"]).toContain('filename="cover.jpg"');
    expect(response.headers["content-disposition"]).not.toContain("Holiday");
  });

  it("answers not-found for a file that is not shared and keeps the ordinary routes closed", async () => {
    const unshared = await upload(personalDriveId);
    const shared = await uploadTestFile(db, storage, { userId: anna, driveId: personalDriveId });
    await share(shared);

    const ordinary = await app.inject({
      method: "POST",
      url: `/files/${shared}/content-tickets`,
      headers: { "x-user-id": stranger },
      payload: { disposition: "inline" },
    });
    const details = await app.inject({
      method: "GET",
      url: `/files/${shared}`,
      headers: { "x-user-id": stranger },
    });

    expect((await requestTicket(unshared)).statusCode).toBe(404);
    expect(ordinary.statusCode).toBe(404);
    expect(details.statusCode).toBe(404);
  });

  it("refuses a caller who is not signed in", async () => {
    const response = await app.inject({
      method: "POST",
      url: `/shared-covers/${randomUUID()}/content-tickets`,
    });

    expect(response.statusCode).toBe(401);
  });

  it("stops serving while the file is in the trash, also for an issued ticket", async () => {
    const cover = await upload(personalDriveId);
    await share(cover);
    const issued = await ticketOf(cover);

    await trashFile(db.db, anna, cover);

    expect((await requestTicket(cover)).statusCode).toBe(404);
    expect((await fetchByTicket(issued)).statusCode).toBe(404);

    await restoreFile(db.db, anna, cover);

    expect((await requestTicket(cover)).statusCode).toBe(201);
  });

  it("stops serving a family cover while its publisher is out of the family", async () => {
    const cover = await upload(familyDriveId);
    await share(cover);
    const issued = await ticketOf(cover);

    await setMembership(anna, false);

    expect((await requestTicket(cover)).statusCode).toBe(404);
    expect((await fetchByTicket(issued)).statusCode).toBe(404);

    await setMembership(anna, true);

    expect((await requestTicket(cover)).statusCode).toBe(201);
  });

  it("keeps serving through a second publisher who still has access", async () => {
    const cover = await upload(familyDriveId);
    await share(cover);
    await share(cover, ben);

    await setMembership(anna, false);

    expect((await requestTicket(cover)).statusCode).toBe(201);
  });

  it.each(["personal to family", "family to personal"])(
    "ends the share when the file moves from %s",
    async (direction) => {
      const fromPersonal = direction === "personal to family";
      const cover = await upload(fromPersonal ? personalDriveId : familyDriveId);
      await share(cover);

      await moveFile(db.db, storage, anna, cover, {
        driveId: fromPersonal ? familyDriveId : personalDriveId,
        parentId: null,
      });

      expect((await requestTicket(cover)).statusCode).toBe(404);
    },
  );

  it("keeps serving the shared version after a newer one is uploaded", async () => {
    const cover = await upload(familyDriveId);
    await share(cover);

    await uploadFileVersion({ db: db.db, storage, maxUploadBytes: 1024 }, ben, {
      fileId: cover,
      declaredMimeType: null,
      body: bodyOf("newer bytes"),
      signal: new AbortController().signal,
    });

    expect((await fetchByTicket(await ticketOf(cover))).body).toBe("cover bytes");
  });
});
