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
import { startFilesTestDatabase } from "../../../test/start-files-test-database.js";
import type { FilesTestDatabase } from "../../../test/types.js";
import { uploadFile } from "../../application/files/upload-file.js";

describe("GET /file-content/:ticket", { timeout: 60_000 }, () => {
  let db: FilesTestDatabase;
  let app: FastifyInstance;
  let storage: FileStorage;
  const anna = randomUUID();
  const ben = randomUUID();
  let driveId: string;
  let notesId: string;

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
  });

  afterEach(async () => {
    await app.close();
  });

  const issueTicket = async (
    disposition: "attachment" | "inline",
    userId = anna,
  ): Promise<string> => {
    const response = await app.inject({
      method: "POST",
      url: `/files/${notesId}/content-tickets`,
      headers: { "x-user-id": userId },
      payload: { disposition },
    });
    return response.json<{ ticket: string }>().ticket;
  };

  const fetchByTicket = (ticket: string, headers: Record<string, string> = {}) =>
    app.inject({ method: "GET", url: `/file-content/${ticket}`, headers });

  it("streams the bytes with no bearer token, the safe headers and no-referrer", async () => {
    const ticket = await issueTicket("attachment");

    const response = await fetchByTicket(ticket);

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe("first draft");
    expect(response.headers["referrer-policy"]).toBe("no-referrer");
    expect(response.headers["content-disposition"]).toMatch(/^attachment/);
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["cache-control"]).toBe("private, no-store");
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("answers a byte range with 206", async () => {
    const ticket = await issueTicket("inline");

    const response = await fetchByTicket(ticket, { range: "bytes=2-5" });

    expect(response.statusCode).toBe(206);
    expect(response.body).toBe("rst ");
  });

  it("refuses a second use of an attachment ticket with the same body as an unknown ticket", async () => {
    const ticket = await issueTicket("attachment");
    await fetchByTicket(ticket);

    const second = await fetchByTicket(ticket);
    const unknown = await fetchByTicket("a".repeat(43));

    expect(second.statusCode).toBe(404);
    expect(second.body).toBe(unknown.body);
  });

  it("lets an inline ticket be used again", async () => {
    const ticket = await issueTicket("inline");

    const first = await fetchByTicket(ticket);
    const second = await fetchByTicket(ticket);

    expect(first.statusCode).toBe(200);
    expect(second.statusCode).toBe(200);
  });

  it("refuses an expired ticket", async () => {
    const ticket = await issueTicket("inline");
    await db.admin.query(
      "UPDATE files.content_ticket SET expires_at = now() - interval '1 second'",
    );

    const response = await fetchByTicket(ticket);
    const unknown = await fetchByTicket("a".repeat(43));

    expect(response.statusCode).toBe(404);
    expect(response.body).toBe(unknown.body);
  });

  it("refuses a malformed ticket with the same body as an unknown ticket", async () => {
    const response = await fetchByTicket("not-a-ticket");
    const unknown = await fetchByTicket("a".repeat(43));

    expect(response.statusCode).toBe(404);
    expect(response.body).toBe(unknown.body);
  });

  it("answers 404 for a ticket whose file was trashed after the ticket was issued", async () => {
    const ticket = await issueTicket("inline");
    await db.admin.query("UPDATE files.file SET deleted_at = now() WHERE file_id = $1", [notesId]);

    const response = await fetchByTicket(ticket);

    expect(response.statusCode).toBe(404);
  });

  it("does not let another person's ticket reveal a file they cannot see", async () => {
    const ticket = await issueTicket("attachment", ben);

    const response = await fetchByTicket(ticket);

    expect(response.statusCode).toBe(404);
  });
});
