// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { createInMemoryFileStorage } from "@offgrid/file-storage";
import type { FileStorage } from "@offgrid/file-storage";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFilesTestApp } from "../../../test/create-files-test-app.js";
import { DEFAULT_TEST_MAX_UPLOAD_BYTES } from "../../../test/constants.js";
import { seedDrive } from "../../../test/seed-drive.js";
import { seedFolder } from "../../../test/seed-folder.js";
import { startFilesTestDatabase } from "../../../test/start-files-test-database.js";
import type { FilesTestDatabase } from "../../../test/types.js";
import { uploadFile } from "../../application/files/upload-file.js";

describe("POST /files/:id/content-tickets", { timeout: 60_000 }, () => {
  let db: FilesTestDatabase;
  let app: FastifyInstance;
  let storage: FileStorage;
  const anna = randomUUID();
  const ben = randomUUID();
  let driveId: string;
  let notesId: string;
  let folderId: string;

  beforeAll(async () => {
    db = await startFilesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    storage = createInMemoryFileStorage();
    app = await createFilesTestApp(db, { storage, maxUploadBytes: DEFAULT_TEST_MAX_UPLOAD_BYTES });
    driveId = await seedDrive(db.admin, {
      owner: { userId: anna, familyId: null },
      name: "Personal",
    });
    const outcome = await uploadFile(
      { db: db.db, storage, maxUploadBytes: DEFAULT_TEST_MAX_UPLOAD_BYTES },
      anna,
      {
        driveId,
        parentId: null,
        name: "Notes.txt",
        mimeType: "text/plain",
        body: Readable.from([Buffer.from("first draft")]),
        signal: new AbortController().signal,
      },
    );
    if (outcome.outcome !== "found") {
      throw new Error("Notes.txt could not be uploaded");
    }
    notesId = outcome.value.fileId;
    folderId = await seedFolder(db.admin, {
      driveId,
      owner: { userId: anna, familyId: null },
      parentId: null,
      name: "Photos",
    });
  });

  afterEach(async () => {
    await app.close();
  });

  const requestTicket = (fileId: string, payload: unknown, userId = anna) =>
    app.inject({
      method: "POST",
      url: `/files/${fileId}/content-tickets`,
      headers: { "x-user-id": userId },
      payload: payload as Record<string, unknown>,
    });

  it("answers 201 with a ticket that expires in about a minute for an attachment", async () => {
    const response = await requestTicket(notesId, { disposition: "attachment" });
    const body = response.json<{ ticket: string; expiresAt: string }>();
    const lifetimeMs = Date.parse(body.expiresAt) - Date.now();

    expect(response.statusCode).toBe(201);
    expect(response.headers["cache-control"]).toBe("no-store");
    expect(body.ticket).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(lifetimeMs).toBeGreaterThan(50_000);
    expect(lifetimeMs).toBeLessThanOrEqual(60_000);
  });

  it("issues an inline ticket that lives about five minutes", async () => {
    const response = await requestTicket(notesId, { disposition: "inline" });
    const lifetimeMs = Date.parse(response.json<{ expiresAt: string }>().expiresAt) - Date.now();

    expect(response.statusCode).toBe(201);
    expect(lifetimeMs).toBeGreaterThan(290_000);
  });

  it("answers 404 for a file another person cannot see", async () => {
    const response = await requestTicket(notesId, { disposition: "attachment" }, ben);

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
  });

  it("answers 404 for a trashed file", async () => {
    await db.admin.query("UPDATE files.file SET deleted_at = now() WHERE file_id = $1", [notesId]);

    const response = await requestTicket(notesId, { disposition: "attachment" });

    expect(response.statusCode).toBe(404);
  });

  it("answers 400 IS_FOLDER for a folder, as the content route does", async () => {
    const response = await requestTicket(folderId, { disposition: "attachment" });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "IS_FOLDER" });
  });

  it("answers 400 for a disposition that is not attachment or inline", async () => {
    const response = await requestTicket(notesId, { disposition: "other" });

    expect(response.statusCode).toBe(400);
  });
});
