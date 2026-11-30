// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { createInMemoryFileStorage } from "@offgrid/file-storage";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startFilesTestDatabase } from "../../../test/start-files-test-database.js";
import type { FilesTestDatabase } from "../../../test/types.js";
import { seedDrive } from "../../../test/seed-drive.js";
import { DEFAULT_TEST_MAX_UPLOAD_BYTES } from "../../../test/constants.js";
import { uploadFile } from "../files/upload-file.js";
import { issueContentTicket } from "./issue-content-ticket.js";
import { redeemContentTicket } from "./redeem-content-ticket.js";

describe("redeemContentTicket", { timeout: 60_000 }, () => {
  let db: FilesTestDatabase;
  const anna = randomUUID();
  let fileId: string;
  const storage = createInMemoryFileStorage();
  const now = new Date();

  beforeAll(async () => {
    db = await startFilesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    const driveId = await seedDrive(db.admin, {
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
    fileId = outcome.value.fileId;
  });

  const issue = async (disposition: "attachment" | "inline") => {
    const outcome = await issueContentTicket(
      { db: db.db },
      anna,
      { fileId, versionId: null, disposition },
      now,
    );
    if (outcome.outcome !== "found") {
      throw new Error("ticket could not be issued");
    }
    return outcome.value.ticket;
  };

  it("lets exactly one of two parallel redeems of an attachment ticket succeed", async () => {
    const ticket = await issue("attachment");

    const outcomes = await Promise.all([
      redeemContentTicket(db.db, ticket, now),
      redeemContentTicket(db.db, ticket, now),
    ]);

    expect(outcomes.filter((outcome) => outcome.outcome === "found")).toHaveLength(1);
  });

  it("returns the user, file and version the ticket was issued for", async () => {
    const ticket = await issue("inline");

    const outcome = await redeemContentTicket(db.db, ticket, now);

    expect(outcome.outcome).toBe("found");
    if (outcome.outcome === "found") {
      expect(outcome.value).toMatchObject({ userId: anna, fileId, disposition: "inline" });
      expect(outcome.value.versionId).not.toBeNull();
    }
  });

  it("answers not-found for a ticket past its expiry", async () => {
    const ticket = await issue("inline");

    const outcome = await redeemContentTicket(db.db, ticket, new Date(now.getTime() + 301_000));

    expect(outcome).toEqual({ outcome: "not-found" });
  });
});
