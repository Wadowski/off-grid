// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { mealCreatedV1, mealVersionPublishedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import {
  createEventBus,
  publishOwnedEvent,
  replayEvents,
  withTransaction,
} from "@offgrid/event-bus";
import { createInMemoryFileStorage } from "@offgrid/file-storage";
import type { FileStorage } from "@offgrid/file-storage";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedDrive } from "../../../test/seed-drive.js";
import { seedFolder } from "../../../test/seed-folder.js";
import { startFilesTestDatabase } from "../../../test/start-files-test-database.js";
import type { FilesTestDatabase } from "../../../test/types.js";
import { uploadTestFile } from "../../../test/upload-test-file.js";
import { trashFile } from "../../application/trash/trash-file.js";
import { registerSharedCoverSubscribers } from "./register-shared-cover-subscribers.js";
import { sharedCoverSubscription } from "./shared-cover-subscription.js";

describe("shared cover subscriber", { timeout: 60_000 }, () => {
  let db: FilesTestDatabase;
  let storage: FileStorage;
  let personalDriveId: string;
  let familyDriveId: string;
  let otherDriveId: string;
  let otherFamilyDriveId: string;
  const anna = randomUUID();
  const ben = randomUUID();
  const familyId = randomUUID();
  const otherFamilyId = randomUUID();

  beforeAll(async () => {
    db = await startFilesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query("TRUNCATE outbox.event, outbox.subscriber_cursor, outbox.dead_letter");
    storage = createInMemoryFileStorage();
    await db.admin.query(
      `INSERT INTO files.family_membership (family_id, user_id, source_version, is_member) VALUES
         ($1, $2, 1, true), ($3, $4, 1, true)`,
      [familyId, anna, otherFamilyId, ben],
    );
    personalDriveId = await seedDrive(db.admin, {
      owner: { userId: anna, familyId: null },
      name: "Anna",
    });
    otherDriveId = await seedDrive(db.admin, {
      owner: { userId: ben, familyId: null },
      name: "Ben",
    });
    familyDriveId = await seedDrive(db.admin, {
      owner: { userId: null, familyId },
      name: "Family",
    });
    otherFamilyDriveId = await seedDrive(db.admin, {
      owner: { userId: null, familyId: otherFamilyId },
      name: "Other family",
    });
  });

  const snapshot = (mealId: string, coverFileId: string | null) => ({
    mealId,
    versionNumber: 1,
    title: "Porridge",
    description: null,
    servings: 2,
    prepMinutes: null,
    cookMinutes: null,
    difficulty: null,
    coverFileId,
    ingredients: [],
    version: 1,
  });

  const publishCreated = (
    coverFileId: string | null,
    forkedFrom: { mealId: string; versionNumber: number } | null = null,
    mealId = randomUUID(),
  ) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        mealCreatedV1,
        { userId: anna },
        { ...snapshot(mealId, coverFileId), forkedFrom },
      ),
    );

  const deliver = async () => {
    const bus = createEventBus({
      pool: db.pool,
      errorSink: createMemoryErrorSink(),
      retryDelayMs: () => 0,
    });
    registerSharedCoverSubscribers({ eventBus: bus, db: db.db });
    await bus.deliverPending();
  };

  const sharedFileIds = async () => {
    const { rows } = await db.admin.query<{ file_id: string }>(
      "SELECT file_id FROM files.shared_cover ORDER BY shared_at",
    );
    return rows.map((row) => row.file_id);
  };

  const upload = (driveId: string, userId = anna, mimeType = "image/jpeg") =>
    uploadTestFile(db, storage, { userId, driveId, mimeType });

  it("shares an image from the publisher's personal or family drive", async () => {
    const personal = await upload(personalDriveId);
    const family = await upload(familyDriveId);

    await publishCreated(personal);
    await publishCreated(family);
    await deliver();

    expect(await sharedFileIds()).toEqual([personal, family]);
  });

  it("shares the cover of a newly published version", async () => {
    const cover = await upload(personalDriveId);
    await withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        mealVersionPublishedV1,
        { userId: anna },
        snapshot(randomUUID(), cover),
      ),
    );

    await deliver();

    expect(await sharedFileIds()).toEqual([cover]);
  });

  it("records nothing for a file the publisher cannot read", async () => {
    await publishCreated(await upload(otherDriveId, ben));
    await publishCreated(await upload(otherFamilyDriveId, ben));
    await publishCreated(randomUUID());
    await publishCreated(null);

    await deliver();

    expect(await sharedFileIds()).toEqual([]);
  });

  it("records nothing for a family file once the publisher is no longer a member", async () => {
    const family = await upload(familyDriveId);
    await db.admin.query(
      "UPDATE files.family_membership SET is_member = false WHERE family_id = $1 AND user_id = $2",
      [familyId, anna],
    );

    await publishCreated(family);
    await deliver();

    expect(await sharedFileIds()).toEqual([]);
  });

  it("records nothing for a file that is not a cover image or is in the trash", async () => {
    const document = await upload(personalDriveId, anna, "application/pdf");
    const trashed = await upload(personalDriveId);
    await trashFile(db.db, anna, trashed);
    const folderId = await seedFolder(db.admin, {
      driveId: personalDriveId,
      owner: { userId: anna, familyId: null },
      parentId: null,
      name: "Old",
    });
    const inside = await uploadTestFile(db, storage, {
      userId: anna,
      driveId: personalDriveId,
      parentId: folderId,
    });
    await trashFile(db.db, anna, folderId);

    await publishCreated(document);
    await publishCreated(trashed);
    await publishCreated(inside);
    await deliver();

    expect(await sharedFileIds()).toEqual([]);
  });

  it("records nothing for a forked meal", async () => {
    const cover = await upload(personalDriveId);

    await publishCreated(cover, { mealId: randomUUID(), versionNumber: 1 });
    await deliver();

    expect(await sharedFileIds()).toEqual([]);
  });

  it("changes nothing on a duplicate event or a replay", async () => {
    const cover = await upload(personalDriveId);
    const mealId = randomUUID();
    await publishCreated(cover, null, mealId);
    await publishCreated(cover, null, mealId);
    await deliver();

    await replayEvents(sharedCoverSubscription(db.db), { pool: db.pool });

    expect(await sharedFileIds()).toEqual([cover]);
  });

  it("dead-letters an event when the handler keeps failing", async () => {
    await publishCreated(randomUUID());
    const failing = {
      $transaction: () => Promise.reject(new Error("unavailable")),
    } as unknown as ModuleDatabase;
    const bus = createEventBus({
      pool: db.pool,
      errorSink: createMemoryErrorSink(),
      maxAttempts: 2,
      retryDelayMs: () => 0,
    });
    registerSharedCoverSubscribers({ eventBus: bus, db: failing });

    await bus.deliverPending();

    const { rows } = await db.admin.query(
      "SELECT subscriber, attempts FROM outbox.dead_letter ORDER BY id",
    );
    expect(rows).toEqual([{ subscriber: "files-shared-cover-from-meals", attempts: 2 }]);
  });
});
