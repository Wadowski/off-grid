// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import Fastify, { type FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { Actor, LinkListItem, RelationsTestDatabase } from "../../../test/types.js";
import { noteProjectionHandler } from "../../events/notes/note-projection-handler.js";
import { registerRelationsRoutes } from "../register-relations-routes.js";

describe("cross-entity link routes with a note end", { timeout: 120_000 }, () => {
  let db: RelationsTestDatabase;
  let app: FastifyInstance;
  const home = randomUUID();
  const anna = randomUUID();
  const ben = randomUUID();
  const dana = randomUUID();
  const carl = randomUUID();
  const stranger = randomUUID();
  const familyNote = randomUUID();
  const annaNote = randomUUID();
  const annaFolder = randomUUID();
  const dentist = randomUUID();
  const annaEvent = randomUUID();
  const danaEvent = randomUUID();
  const carlEvent = randomUUID();
  const unknownNote = randomUUID();
  const annaNoteToRemove = randomUUID();
  const annaRemovedLink = randomUUID();
  const carlLink = randomUUID();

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
         ($1, $2, 1, true), ($1, $3, 1, true)`,
      [home, anna, ben],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, source_version) VALUES
         ('calendar-event', $1, $2, NULL, 'Dentist', 1),
         ('calendar-event', $3, NULL, $4, 'Anna call', 1),
         ('calendar-event', $5, NULL, $6, 'Dana meeting', 1),
         ('calendar-event', $7, NULL, $8, 'Carl call', 1)`,
      [dentist, home, annaEvent, anna, danaEvent, dana, carlEvent, carl],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, container_id, source_version, links_governed_by_end) VALUES
         ('note', $1, $2, NULL, 'Family plan', NULL, 1, true),
         ('note', $3, NULL, $4, 'Anna notes', $5, 1, true)`,
      [familyNote, home, annaNote, anna, annaFolder],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_container (entity_type, container_id, user_id, parent_id, source_version) VALUES
         ('note', $1, $2, NULL, 1)`,
      [annaFolder, anna],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity_grant (entity_type, entity_id, grantee_user_id, user_id, access_type, source_version) VALUES
         ('note', $1, $2, $3, 'edit', 1),
         ('note', $1, $4, $3, 'view', 1)`,
      [annaNote, dana, anna, carl],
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

  const linkNoteToEvent = (noteId: string, actor: Actor, eventId = annaEvent) =>
    send("POST", "/links", actor, {
      sourceType: "note",
      sourceId: noteId,
      targetType: "calendar-event",
      targetId: eventId,
    });

  const listOf = (entityType: "note" | "calendar-event", entityId: string, actor: Actor) =>
    send("GET", `/links?entityType=${entityType}&entityId=${entityId}`, actor);

  const linksOf = async (entityType: "note" | "calendar-event", entityId: string, actor: Actor) =>
    (await listOf(entityType, entityId, actor)).json<{ links: LinkListItem[] }>().links;

  const familyMember: Actor = { userId: ben, familyId: home };
  const owner: Actor = { userId: anna };

  it("creates a link from a family note to an event as a family member", async () => {
    const response = await linkNoteToEvent(familyNote, familyMember, dentist);

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ sourceType: "note", targetType: "calendar-event" });
  });

  it("lists the note end with its title and type from both sides", async () => {
    const created = await linkNoteToEvent(familyNote, familyMember, dentist);

    const fromNote = await linksOf("note", familyNote, familyMember);
    expect(fromNote).toEqual([
      expect.objectContaining({
        id: created.json().id,
        title: "Dentist",
        end: { type: "calendar-event", id: dentist, title: "Dentist" },
      }),
    ]);

    const fromEvent = await linksOf("calendar-event", dentist, familyMember);
    expect(fromEvent).toEqual([
      expect.objectContaining({
        id: created.json().id,
        title: "Family plan",
        end: { type: "note", id: familyNote, title: "Family plan" },
      }),
    ]);
  });

  it("returns the existing link for the same pair in either direction", async () => {
    const first = await linkNoteToEvent(familyNote, familyMember, dentist);
    const again = await linkNoteToEvent(familyNote, familyMember, dentist);
    const reverse = await send("POST", "/links", familyMember, {
      sourceType: "calendar-event",
      sourceId: dentist,
      targetType: "note",
      targetId: familyNote,
    });

    expect(again.statusCode).toBe(200);
    expect(again.json().id).toBe(first.json().id);
    expect(reverse.statusCode).toBe(200);
    expect(reverse.json().id).toBe(first.json().id);
  });

  it("refuses a link that joins two notes with 422", async () => {
    const response = await send("POST", "/links", owner, {
      sourceType: "note",
      sourceId: annaNote,
      targetType: "note",
      targetId: familyNote,
    });

    expect(response.statusCode).toBe(422);
    expect(response.json()).toMatchObject({ code: "LINK_PAIR_NOT_ALLOWED" });
  });

  it("refuses a link with an unknown end type with 400", async () => {
    const response = await send("POST", "/links", owner, {
      sourceType: "list",
      sourceId: annaNote,
      targetType: "calendar-event",
      targetId: dentist,
    });

    expect(response.statusCode).toBe(400);
  });

  it("lets the owner of a personal note link it and see the link", async () => {
    const created = await linkNoteToEvent(annaNote, owner);

    expect(created.statusCode).toBe(201);
    expect(await linksOf("note", annaNote, owner)).toEqual([
      expect.objectContaining({ id: created.json().id, title: "Anna call" }),
    ]);
  });

  it("lets an edit sharee link the shared note, and the owner delete that link", async () => {
    const created = await linkNoteToEvent(annaNote, { userId: dana }, danaEvent);

    expect(created.statusCode).toBe(201);
    const removed = await send("DELETE", `/links/${created.json().id}`, owner);
    expect(removed.statusCode).toBe(204);
  });

  it("refuses a view sharee's create with 403", async () => {
    const refused = await linkNoteToEvent(annaNote, { userId: carl }, carlEvent);

    expect(refused.statusCode).toBe(403);
    expect(refused.json()).toMatchObject({ code: "FORBIDDEN" });
  });

  it("lets a view sharee list the links to a note whose other end they can see", async () => {
    await insertCarlLink();

    expect(await linksOf("note", annaNote, { userId: carl })).toEqual([
      expect.objectContaining({ id: carlLink, title: "Carl call" }),
    ]);
  });

  it("refuses a view sharee's delete of a link to the shared note with 403", async () => {
    await insertCarlLink();

    const response = await send("DELETE", `/links/${carlLink}`, { userId: carl });

    expect(response.statusCode).toBe(403);
  });

  it("answers 404 for a note a stranger cannot see, on create and on list", async () => {
    const create = await linkNoteToEvent(familyNote, { userId: stranger });
    expect(create.statusCode).toBe(404);
    expect(create.json()).toMatchObject({ code: "NOT_FOUND" });

    const list = await listOf("note", familyNote, { userId: stranger });
    expect(list.statusCode).toBe(404);
  });

  it("answers 404 for an unknown note id", async () => {
    const response = await linkNoteToEvent(unknownNote, owner);

    expect(response.statusCode).toBe(404);
  });

  it("hides the links of a trashed note and shows them after restore", async () => {
    await linkNoteToEvent(annaNote, owner);
    await db.admin.query(
      "UPDATE relations.linkable_entity SET deleted_at = now() WHERE entity_type = 'note' AND entity_id = $1",
      [annaNote],
    );

    expect((await listOf("note", annaNote, owner)).statusCode).toBe(404);
    expect((await linkNoteToEvent(annaNote, owner)).statusCode).toBe(404);

    await db.admin.query(
      "UPDATE relations.linkable_entity SET deleted_at = NULL WHERE entity_type = 'note' AND entity_id = $1",
      [annaNote],
    );

    expect(await linksOf("note", annaNote, owner)).toHaveLength(1);
  });

  it("hides the links of a note in a trashed folder and shows them after the folder is restored", async () => {
    await linkNoteToEvent(annaNote, owner);
    await db.admin.query(
      "UPDATE relations.linkable_container SET deleted_at = now() WHERE entity_type = 'note' AND container_id = $1",
      [annaFolder],
    );

    expect((await listOf("note", annaNote, owner)).statusCode).toBe(404);
    expect(await linksOf("calendar-event", annaEvent, owner)).toEqual([]);

    await db.admin.query(
      "UPDATE relations.linkable_container SET deleted_at = NULL WHERE entity_type = 'note' AND container_id = $1",
      [annaFolder],
    );

    expect(await linksOf("note", annaNote, owner)).toHaveLength(1);
  });

  it("hides a note from a sharee whose share is removed, on list and on create", async () => {
    await linkNoteToEvent(annaNote, owner);
    await db.admin.query(
      "UPDATE relations.linkable_entity_grant SET is_removed = true WHERE entity_type = 'note' AND entity_id = $1 AND grantee_user_id = $2",
      [annaNote, dana],
    );

    expect((await listOf("note", annaNote, { userId: dana })).statusCode).toBe(404);
    expect((await linkNoteToEvent(annaNote, { userId: dana }, danaEvent)).statusCode).toBe(404);
  });

  it("removes the links the owner made to a note when the note is removed", async () => {
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, user_id, title, source_version, links_governed_by_end) VALUES ('note', $1, $2, 'Gone', 1, true)`,
      [annaNoteToRemove, anna],
    );
    await db.admin.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, user_id, created_by)
       VALUES ($1, 'note', $2, 'calendar-event', $3, $4, $4)`,
      [annaRemovedLink, annaNoteToRemove, annaEvent, anna],
    );

    await noteProjectionHandler(db.db, {
      id: randomUUID(),
      type: "note-removed-v1",
      version: 1,
      occurredAt: "2026-12-05T10:00:00.000Z",
      traceId: "trace-under-test",
      familyId: null,
      userId: anna,
      sourceVersion: 2,
      payload: { noteId: annaNoteToRemove, ownerUserId: anna, ownerFamilyId: null, version: 2 },
    } as unknown as Parameters<typeof noteProjectionHandler>[1]);

    const { rows } = await db.admin.query(
      "SELECT link_id FROM relations.cross_entity_link WHERE link_id = $1",
      [annaRemovedLink],
    );
    expect(rows).toEqual([]);
  });

  const insertCarlLink = async (): Promise<void> => {
    await db.admin.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, user_id, created_by)
       VALUES ($1, 'note', $2, 'calendar-event', $3, $4, $4)`,
      [carlLink, annaNote, carlEvent, carl],
    );
  };
});
