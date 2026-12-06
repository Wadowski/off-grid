// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFilesTestApp } from "../../../test/create-files-test-app.js";
import { seedDrive } from "../../../test/seed-drive.js";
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
    expect(body.items[0]).not.toHaveProperty("isFolder");
    expect(typeof body.nextCursor).toBe("string");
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
