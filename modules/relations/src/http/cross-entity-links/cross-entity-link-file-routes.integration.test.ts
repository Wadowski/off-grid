// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import Fastify, { type FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { Actor, RelationsTestDatabase } from "../../../test/types.js";
import { eventGuestInvitedHandler } from "../../events/event-guests/event-guest-invited-handler.js";
import { fileProjectionHandler } from "../../events/files/file-projection-handler.js";
import { registerRelationsRoutes } from "../register-relations-routes.js";

describe("cross-entity link routes with file ends", { timeout: 60_000 }, () => {
  let db: RelationsTestDatabase;
  let app: FastifyInstance;
  const home = randomUUID();
  const other = randomUUID();
  const anna = randomUUID();
  const ben = randomUUID();
  const cara = randomUUID();
  const dentist = randomUUID();
  const annaPrivate = randomUUID();
  const carasEvent = randomUUID();
  const receipt = randomUUID();
  const taxesFolder = randomUUID();
  const taxesForm = randomUUID();
  const trashedFolder = randomUUID();
  const fileInTrashedFolder = randomUUID();
  const trashedFile = randomUUID();
  const removedFile = randomUUID();
  const annaDiary = randomUUID();
  const caraFile = randomUUID();
  const missingFile = randomUUID();

  beforeAll(async () => {
    db = await startRelationsTestDatabase();
    app = Fastify();
    await app.register(async (api) =>
      registerRelationsRoutes(api, {
        db: db.db,
        currentUserId: (request) => request.headers["x-user-id"]?.toString() ?? null,
        currentFamilyId: (request) => request.headers["x-family-id"]?.toString() ?? null,
      }),
    );
    await app.ready();
  }, 120_000);

  afterAll(async () => {
    await app.close();
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query(
      `INSERT INTO relations.family_member (family_id, user_id, source_version, is_member) VALUES
         ($1, $2, 1, true), ($1, $3, 1, true), ($4, $5, 1, true)`,
      [home, anna, ben, other, cara],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, source_version) VALUES
         ('calendar-event', $1, $2, NULL, 'Dentist', 1),
         ('calendar-event', $3, NULL, $4, 'Anna private', 1),
         ('calendar-event', $5, $6, NULL, 'Cara event', 1)`,
      [dentist, home, annaPrivate, anna, carasEvent, other],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_file (file_id, family_id, user_id, parent_id, is_folder, name, deleted_at, drive_id, source_version) VALUES
         ($1, $2, NULL, NULL, false, 'Receipt', NULL, gen_random_uuid(), 1),
         ($3, $2, NULL, NULL, true, 'Taxes', NULL, gen_random_uuid(), 1),
         ($4, $2, NULL, $3, false, 'Tax form', NULL, gen_random_uuid(), 1),
         ($5, $2, NULL, NULL, true, 'Old folder', now(), gen_random_uuid(), 1),
         ($6, $2, NULL, $5, false, 'Inside old folder', NULL, gen_random_uuid(), 1),
         ($7, $2, NULL, NULL, false, 'Trashed receipt', now(), gen_random_uuid(), 1),
         ($8, $2, NULL, NULL, false, 'Removed draft', now(), gen_random_uuid(), 1),
         ($9, NULL, $10, NULL, false, 'Anna diary', NULL, gen_random_uuid(), 1),
         ($11, $12, NULL, NULL, false, 'Cara file', NULL, gen_random_uuid(), 1)`,
      [
        receipt,
        home,
        taxesFolder,
        taxesForm,
        trashedFolder,
        fileInTrashedFolder,
        trashedFile,
        removedFile,
        annaDiary,
        anna,
        caraFile,
        other,
      ],
    );
  });

  const send = (method: "GET" | "POST" | "DELETE", url: string, actor: Actor, payload?: unknown) =>
    app.inject({
      method,
      url,
      payload: payload as Record<string, unknown> | undefined,
      headers: {
        "x-user-id": actor.userId,
        ...(actor.familyId ? { "x-family-id": actor.familyId } : {}),
      },
    });

  const linkEnds = (
    source: { type: string; id: string },
    target: { type: string; id: string },
    actor: Actor,
  ) =>
    send("POST", "/links", actor, {
      sourceType: source.type,
      sourceId: source.id,
      targetType: target.type,
      targetId: target.id,
    });

  const event = (id: string) => ({ type: "calendar-event", id });
  const file = (id: string) => ({ type: "file", id });

  const listOf = async (entityType: string, entityId: string, actor: Actor) => {
    const response = await send(
      "GET",
      `/links?entityType=${entityType}&entityId=${entityId}`,
      actor,
    );
    return response;
  };

  const setFileDeletedAt = (fileId: string, deletedAt: string | null) =>
    db.admin.query(
      "UPDATE relations.linkable_file SET deleted_at = $2, source_version = source_version + 1 WHERE file_id = $1",
      [fileId, deletedAt],
    );

  const driveIdOf = async (fileId: string): Promise<string | null> => {
    const { rows } = await db.admin.query<{ drive_id: string | null }>(
      "SELECT drive_id FROM relations.linkable_file WHERE file_id = $1",
      [fileId],
    );
    return rows[0]?.drive_id ?? null;
  };

  const fileUpdatedTo = (fileId: string, sourceVersion: number, driveId: string) =>
    fileProjectionHandler(db.db, {
      id: randomUUID(),
      type: "file-updated-v1",
      version: 1,
      occurredAt: "2026-11-20T09:00:00.000Z",
      traceId: "trace-under-test",
      familyId: home,
      userId: null,
      sourceVersion,
      payload: {
        fileId,
        driveId,
        ownerFamilyId: home,
        ownerUserId: null,
        parentId: null,
        isFolder: false,
        name: "Receipt",
        size: 10,
        currentVersionId: null,
        deletedAt: null,
        version: sourceVersion,
      },
    } as Parameters<typeof fileProjectionHandler>[1]);

  const annaHome: Actor = { userId: anna, familyId: home };
  const benHome: Actor = { userId: ben, familyId: home };

  it("creates a link from an event to a family file and reports 201", async () => {
    const response = await linkEnds(event(dentist), file(receipt), annaHome);

    expect(response.statusCode).toBe(201);
  });

  it("creates a link from a file to an event and reports 201", async () => {
    const response = await linkEnds(file(receipt), event(dentist), annaHome);

    expect(response.statusCode).toBe(201);
  });

  it("accepts a folder as a file end", async () => {
    const response = await linkEnds(file(taxesFolder), event(dentist), annaHome);

    expect(response.statusCode).toBe(201);
  });

  it("returns the existing link when the same ordered file pair is linked again", async () => {
    const first = await linkEnds(event(dentist), file(receipt), annaHome);
    const again = await linkEnds(event(dentist), file(receipt), annaHome);

    expect(again.statusCode).toBe(200);
    expect(again.json().id).toBe(first.json().id);
  });

  it("refuses a file linked to itself", async () => {
    const response = await linkEnds(file(receipt), file(receipt), annaHome);

    expect(response.statusCode).toBe(422);
  });

  it("answers 404 with the same body for a missing file and a file of another family", async () => {
    const missing = await linkEnds(event(dentist), file(missingFile), annaHome);
    const otherFamily = await linkEnds(event(dentist), file(caraFile), annaHome);

    expect(missing.statusCode).toBe(404);
    expect(otherFamily.statusCode).toBe(404);
    expect(otherFamily.body).toBe(missing.body);
  });

  it("answers 404 for another person's personal file", async () => {
    const response = await linkEnds(event(dentist), file(annaDiary), benHome);

    expect(response.statusCode).toBe(404);
  });

  it("lists an empty set of links for the owner of a personal file with no links", async () => {
    const response = await send("GET", `/links?entityType=file&entityId=${annaDiary}`, {
      userId: anna,
      familyId: null,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ links: [] });
  });

  it.each([
    ["a trashed file", () => trashedFile],
    ["a file under a trashed folder", () => fileInTrashedFolder],
    ["a removed file", () => removedFile],
  ])("answers 404 for %s", async (_label, fileId) => {
    const response = await linkEnds(event(dentist), file(fileId()), annaHome);

    expect(response.statusCode).toBe(404);
  });

  it("answers 409 when the same ordered pair exists but the caller cannot see the link", async () => {
    const annaReview = randomUUID();
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, source_version)
       VALUES ('calendar-event', $1, NULL, $2, 'Anna review', 1)`,
      [annaReview, anna],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity_guest (entity_type, entity_id, user_id, host_user_id)
       VALUES ('calendar-event', $1, $2, $3), ('calendar-event', $4, $2, $3)`,
      [annaPrivate, ben, anna, annaReview],
    );
    await linkEnds(event(annaPrivate), event(annaReview), { userId: anna });

    const response = await linkEnds(event(annaPrivate), event(annaReview), benHome);

    expect(response.statusCode).toBe(409);
  });

  it("lists a file link from the event side with the file's name and typed end", async () => {
    const created = await linkEnds(event(dentist), file(taxesFolder), annaHome);
    const taxesDriveId = await driveIdOf(taxesFolder);

    const response = await listOf("calendar-event", dentist, annaHome);

    expect(response.statusCode).toBe(200);
    expect(response.json().links).toEqual([
      expect.objectContaining({
        id: created.json().id,
        title: "Taxes",
        end: {
          type: "file",
          id: taxesFolder,
          title: "Taxes",
          isFolder: true,
          driveId: taxesDriveId,
        },
      }),
    ]);
  });

  it("omits a file end whose drive id is not known yet, as a file it cannot see", async () => {
    await linkEnds(event(dentist), file(receipt), annaHome);
    await db.admin.query("UPDATE relations.linkable_file SET drive_id = NULL WHERE file_id = $1", [
      receipt,
    ]);

    const response = await listOf("calendar-event", dentist, annaHome);

    expect(response.json().links).toEqual([]);
  });

  it("shows the new drive id on the file end after the file moves to another drive", async () => {
    const movedDriveId = randomUUID();
    await linkEnds(event(dentist), file(receipt), annaHome);

    await fileUpdatedTo(receipt, 2, movedDriveId);
    const response = await listOf("calendar-event", dentist, annaHome);

    expect(response.json().links).toEqual([
      expect.objectContaining({
        end: expect.objectContaining({ id: receipt, driveId: movedDriveId }),
      }),
    ]);
  });

  it("lists a calendar event from the file side with its title and typed end", async () => {
    await linkEnds(file(receipt), event(dentist), annaHome);

    const response = await listOf("file", receipt, annaHome);

    expect(response.json().links).toEqual([
      expect.objectContaining({
        title: "Dentist",
        end: { type: "calendar-event", id: dentist, title: "Dentist" },
      }),
    ]);
  });

  it("hides a link while its file is trashed, and shows it again after restore", async () => {
    await linkEnds(event(dentist), file(receipt), annaHome);

    await setFileDeletedAt(receipt, new Date().toISOString());
    expect((await listOf("calendar-event", dentist, annaHome)).json().links).toEqual([]);

    await setFileDeletedAt(receipt, null);
    expect((await listOf("calendar-event", dentist, annaHome)).json().links).toEqual([
      expect.objectContaining({ title: "Receipt" }),
    ]);
  });

  it("hides a link while an ancestor folder of its file is trashed", async () => {
    await linkEnds(event(dentist), file(taxesForm), annaHome);
    await setFileDeletedAt(taxesFolder, new Date().toISOString());

    expect((await listOf("calendar-event", dentist, annaHome)).json().links).toEqual([]);
  });

  it("answers 404 when listing links of a trashed file", async () => {
    const response = await listOf("file", trashedFile, annaHome);

    expect(response.statusCode).toBe(404);
  });

  it("removes a file link and refuses to remove it twice", async () => {
    const created = await linkEnds(event(dentist), file(receipt), annaHome);
    const url = `/links/${created.json().id}`;

    expect((await send("DELETE", url, annaHome)).statusCode).toBe(204);
    expect((await send("DELETE", url, annaHome)).statusCode).toBe(404);
    expect((await listOf("file", receipt, annaHome)).json().links).toEqual([]);
  });

  it("lists a family file link for a guest who is a member of the owning family", async () => {
    await eventGuestInvitedHandler(db.db, {
      id: randomUUID(),
      type: "calendar-event-guest-invited-v1",
      version: 1,
      occurredAt: "2026-11-20T09:00:00.000Z",
      traceId: "trace-under-test",
      familyId: null,
      userId: anna,
      sourceVersion: 1,
      payload: { eventId: annaPrivate, guestUserId: ben },
    } as Parameters<typeof eventGuestInvitedHandler>[1]);
    await linkEnds(event(annaPrivate), file(receipt), annaHome);

    const response = await listOf("calendar-event", annaPrivate, benHome);

    expect(response.json().links).toEqual([expect.objectContaining({ title: "Receipt" })]);
  });

  it("hides a personal file end from a guest even when the link is family-owned", async () => {
    await eventGuestInvitedHandler(db.db, {
      id: randomUUID(),
      type: "calendar-event-guest-invited-v1",
      version: 1,
      occurredAt: "2026-11-20T09:00:00.000Z",
      traceId: "trace-under-test",
      familyId: null,
      userId: anna,
      sourceVersion: 1,
      payload: { eventId: annaPrivate, guestUserId: ben },
    } as Parameters<typeof eventGuestInvitedHandler>[1]);
    await linkEnds(event(annaPrivate), file(annaDiary), annaHome);

    const guestView = await listOf("calendar-event", annaPrivate, benHome);
    const ownerView = await listOf("calendar-event", annaPrivate, annaHome);

    expect(guestView.statusCode).toBe(200);
    expect(guestView.json().links).toEqual([]);
    expect(ownerView.json().links).toEqual([expect.objectContaining({ title: "Anna diary" })]);
  });

  it("answers 404 for a removed file, without a visible link", async () => {
    await fileProjectionHandler(db.db, {
      id: randomUUID(),
      type: "file-removed-v1",
      version: 1,
      occurredAt: "2026-11-20T09:00:00.000Z",
      traceId: "trace-under-test",
      familyId: home,
      userId: null,
      sourceVersion: 2,
      payload: { fileId: receipt },
    } as Parameters<typeof fileProjectionHandler>[1]);

    expect((await linkEnds(event(dentist), file(receipt), annaHome)).statusCode).toBe(404);
  });

  it("returns the existing family link when the reverse pair is posted", async () => {
    const first = await linkEnds(file(receipt), event(dentist), annaHome);
    const reverse = await linkEnds(event(dentist), file(receipt), annaHome);

    expect(reverse.statusCode).toBe(200);
    expect(reverse.json().id).toBe(first.json().id);
  });

  it("lists a reverse-posted file pair once from each side", async () => {
    await linkEnds(file(receipt), event(dentist), annaHome);
    await linkEnds(event(dentist), file(receipt), annaHome);

    const fileSide = await listOf("file", receipt, annaHome);
    const eventSide = await listOf("calendar-event", dentist, annaHome);

    expect(fileSide.json().links).toHaveLength(1);
    expect(eventSide.json().links).toHaveLength(1);
  });

  it("answers 409 for a reverse pair the caller cannot see, in either direction", async () => {
    const annaReview = randomUUID();
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, source_version)
       VALUES ('calendar-event', $1, NULL, $2, 'Anna review', 1)`,
      [annaReview, anna],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity_guest (entity_type, entity_id, user_id, host_user_id)
       VALUES ('calendar-event', $1, $2, $3), ('calendar-event', $4, $2, $3)`,
      [annaPrivate, ben, anna, annaReview],
    );
    await linkEnds(event(annaReview), event(annaPrivate), { userId: anna });

    const forward = await linkEnds(event(annaPrivate), event(annaReview), benHome);
    const backward = await linkEnds(event(annaReview), event(annaPrivate), benHome);

    expect(forward.statusCode).toBe(409);
    expect(backward.statusCode).toBe(409);
  });
});
