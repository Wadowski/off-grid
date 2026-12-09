// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFilesTestApp } from "../../../test/create-files-test-app.js";
import { seedDrive } from "../../../test/seed-drive.js";
import { seedFolder } from "../../../test/seed-folder.js";
import { seedRegularFile } from "../../../test/seed-regular-file.js";
import { startFilesTestDatabase } from "../../../test/start-files-test-database.js";
import type { FilesTestDatabase, SeedOwner } from "../../../test/types.js";

describe("GET /files/search", { timeout: 60_000 }, () => {
  let db: FilesTestDatabase;
  let app: FastifyInstance;
  const anna = randomUUID();
  const owner: SeedOwner = { userId: anna, familyId: null };

  beforeAll(async () => {
    db = await startFilesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    app = await createFilesTestApp(db);
  });

  afterEach(async () => {
    await app.close();
  });

  it("answers 200 with the matching files and a next cursor when there is another page", async () => {
    const driveId = await seedDrive(db.admin, { owner, name: "Personal" });
    for (const name of ["Plan 1.txt", "Plan 2.txt", "Plan 3.txt"]) {
      await seedRegularFile(db.admin, {
        driveId,
        owner,
        parentId: null,
        name,
        sizeBytes: 7,
        createdByUserId: anna,
      });
    }

    const response = await app.inject({
      method: "GET",
      url: `/files/search?q=plan&driveId=${driveId}&limit=2`,
      headers: { "x-user-id": anna },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.items.map((item: { name: string }) => item.name)).toEqual([
      "Plan 1.txt",
      "Plan 2.txt",
    ]);
    expect(body.items[0]).toMatchObject({ driveId, mimeType: "text/plain", size: 7 });
    expect(body.items[0]).toMatchObject({ isFolder: false });
    expect(typeof body.nextCursor).toBe("string");
  });

  it("answers with files only when includeFolders is not given", async () => {
    const driveId = await seedDrive(db.admin, { owner, name: "Personal" });
    await seedFolder(db.admin, { driveId, owner, parentId: null, name: "Plan folder" });
    await seedRegularFile(db.admin, {
      driveId,
      owner,
      parentId: null,
      name: "Plan.txt",
      sizeBytes: 7,
      createdByUserId: anna,
    });

    const response = await app.inject({
      method: "GET",
      url: `/files/search?q=plan&driveId=${driveId}`,
      headers: { "x-user-id": anna },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().items.map((item: { name: string }) => item.name)).toEqual(["Plan.txt"]);
  });

  it("answers a matching folder with isFolder and its parent path when includeFolders is true", async () => {
    const driveId = await seedDrive(db.admin, { owner, name: "Personal" });
    const documentsId = await seedFolder(db.admin, {
      driveId,
      owner,
      parentId: null,
      name: "Documents",
    });
    await seedFolder(db.admin, { driveId, owner, parentId: documentsId, name: "Plan folder" });

    const response = await app.inject({
      method: "GET",
      url: `/files/search?q=plan&driveId=${driveId}&includeFolders=true`,
      headers: { "x-user-id": anna },
    });

    expect(response.statusCode).toBe(200);
    const [folder] = response.json().items;
    expect(folder).toMatchObject({
      name: "Plan folder",
      driveId,
      isFolder: true,
      parentPath: ["Documents"],
    });
    expect(folder).not.toHaveProperty("mimeType");
    expect(folder).not.toHaveProperty("size");
  });

  it("answers 400 for an includeFolders value that is not true or false", async () => {
    const response = await app.inject({
      method: "GET",
      url: `/files/search?q=plan&driveId=${randomUUID()}&includeFolders=yes`,
      headers: { "x-user-id": anna },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().code).toBe("VALIDATION_FAILED");
  });

  it("answers 401 without a signed-in person", async () => {
    const response = await app.inject({ method: "GET", url: "/files/search?q=plan" });

    expect(response.statusCode).toBe(401);
  });

  it("answers 400 for an empty query", async () => {
    const response = await app.inject({
      method: "GET",
      url: `/files/search?q=%20&driveId=${randomUUID()}`,
      headers: { "x-user-id": anna },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().code).toBe("VALIDATION_FAILED");
  });

  it("answers 400 for a cursor that is not from a search", async () => {
    const response = await app.inject({
      method: "GET",
      url: `/files/search?q=plan&driveId=${randomUUID()}&cursor=not-a-cursor`,
      headers: { "x-user-id": anna },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().code).toBe("VALIDATION_FAILED");
  });
});
