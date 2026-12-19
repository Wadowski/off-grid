// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { LinkableEntityType } from "@offgrid/contracts";
import Fastify, { type FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { Actor, LinkListItem, RelationsTestDatabase } from "../../../test/types.js";
import { listProjectionHandler } from "../../events/lists/list-projection-handler.js";
import { registerRelationsRoutes } from "../register-relations-routes.js";

describe("cross-entity link routes with a list end", { timeout: 120_000 }, () => {
  let db: RelationsTestDatabase;
  let app: FastifyInstance;
  const home = randomUUID();
  const anna = randomUUID();
  const ben = randomUUID();
  const dana = randomUUID();
  const carl = randomUUID();
  const stranger = randomUUID();
  const familyList = randomUUID();
  const annaList = randomUUID();
  const otherList = randomUUID();
  const unknownList = randomUUID();
  const annaNote = randomUUID();
  const annaFile = randomUUID();
  const annaDrive = randomUUID();
  const annaEvent = randomUUID();
  const danaEvent = randomUUID();
  const carlEvent = randomUUID();
  const dentist = randomUUID();
  const listToRemove = randomUUID();
  const removedLink = randomUUID();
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
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, source_version, links_governed_by_end) VALUES
         ('list', $1, $2, NULL, 'Family groceries', 1, true),
         ('list', $3, NULL, $4, 'Anna groceries', 1, true),
         ('list', $5, NULL, $4, 'Anna hardware', 1, true),
         ('note', $6, NULL, $4, 'Dinner plan', 1, true)`,
      [familyList, home, annaList, anna, otherList, annaNote],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_file (file_id, family_id, user_id, drive_id, parent_id, is_folder, name, deleted_at, source_version)
       VALUES ($1, NULL, $2, $3, NULL, false, 'Recipe.pdf', NULL, 1)`,
      [annaFile, anna, annaDrive],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity_grant (entity_type, entity_id, grantee_user_id, user_id, access_type, source_version) VALUES
         ('list', $1, $2, $3, 'edit', 1),
         ('list', $1, $4, $3, 'view', 1)`,
      [annaList, dana, anna, carl],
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

  const link = (
    sourceType: LinkableEntityType,
    sourceId: string,
    targetType: LinkableEntityType,
    targetId: string,
    actor: Actor,
  ) => send("POST", "/links", actor, { sourceType, sourceId, targetType, targetId });

  const linkListToEvent = (listId: string, actor: Actor, eventId = annaEvent) =>
    link("list", listId, "calendar-event", eventId, actor);

  const listOf = (entityType: LinkableEntityType, entityId: string, actor: Actor) =>
    send("GET", `/links?entityType=${entityType}&entityId=${entityId}`, actor);

  const linksOf = async (entityType: LinkableEntityType, entityId: string, actor: Actor) =>
    (await listOf(entityType, entityId, actor)).json<{ links: LinkListItem[] }>().links;

  const trashList = (listId: string) =>
    db.admin.query(
      "UPDATE relations.linkable_entity SET deleted_at = now() WHERE entity_type = 'list' AND entity_id = $1",
      [listId],
    );

  const restoreList = (listId: string) =>
    db.admin.query(
      "UPDATE relations.linkable_entity SET deleted_at = NULL WHERE entity_type = 'list' AND entity_id = $1",
      [listId],
    );

  const familyMember: Actor = { userId: ben, familyId: home };
  const owner: Actor = { userId: anna };

  it("creates a link from a family list to an event as a family member", async () => {
    const response = await linkListToEvent(familyList, familyMember, dentist);

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ sourceType: "list", targetType: "calendar-event" });
  });

  it("lists the list end with its title and type from both sides", async () => {
    const created = await linkListToEvent(familyList, familyMember, dentist);

    expect(await linksOf("list", familyList, familyMember)).toEqual([
      expect.objectContaining({
        id: created.json().id,
        title: "Dentist",
        end: { type: "calendar-event", id: dentist, title: "Dentist" },
      }),
    ]);
    expect(await linksOf("calendar-event", dentist, familyMember)).toEqual([
      expect.objectContaining({
        id: created.json().id,
        title: "Family groceries",
        end: { type: "list", id: familyList, title: "Family groceries" },
      }),
    ]);
  });

  it("links a list to a note and to a file, and lists the list as a backlink of each", async () => {
    expect((await link("list", annaList, "note", annaNote, owner)).statusCode).toBe(201);
    expect((await link("file", annaFile, "list", annaList, owner)).statusCode).toBe(201);

    expect((await linksOf("note", annaNote, owner)).map((item) => item.title)).toEqual([
      "Anna groceries",
    ]);
    expect((await linksOf("file", annaFile, owner)).map((item) => item.title)).toEqual([
      "Anna groceries",
    ]);
    expect((await linksOf("list", annaList, owner)).map((item) => item.title).sort()).toEqual([
      "Dinner plan",
      "Recipe.pdf",
    ]);
  });

  it("returns the existing link for the same pair in either direction", async () => {
    const first = await linkListToEvent(familyList, familyMember, dentist);
    const again = await linkListToEvent(familyList, familyMember, dentist);
    const reverse = await link("calendar-event", dentist, "list", familyList, familyMember);

    expect(again.statusCode).toBe(200);
    expect(again.json().id).toBe(first.json().id);
    expect(reverse.statusCode).toBe(200);
    expect(reverse.json().id).toBe(first.json().id);
  });

  it("refuses a link that joins two lists with 422 LINK_PAIR_NOT_ALLOWED", async () => {
    const response = await link("list", annaList, "list", otherList, owner);

    expect(response.statusCode).toBe(422);
    expect(response.json()).toMatchObject({ code: "LINK_PAIR_NOT_ALLOWED" });
  });

  it("refuses a link of a list to itself with 422", async () => {
    const response = await link("list", annaList, "list", annaList, owner);

    expect(response.statusCode).toBe(422);
  });

  it("lets an edit sharee link the shared list, and the owner delete that link", async () => {
    const created = await linkListToEvent(annaList, { userId: dana }, danaEvent);

    expect(created.statusCode).toBe(201);
    expect((await send("DELETE", `/links/${created.json().id}`, owner)).statusCode).toBe(204);
  });

  it("lets the owner delete a link and removes it from both ends", async () => {
    const created = await linkListToEvent(annaList, owner);

    expect((await send("DELETE", `/links/${created.json().id}`, owner)).statusCode).toBe(204);
    expect(await linksOf("list", annaList, owner)).toEqual([]);
    expect(await linksOf("calendar-event", annaEvent, owner)).toEqual([]);
  });

  it("refuses a view sharee's create with 403", async () => {
    const refused = await linkListToEvent(annaList, { userId: carl }, carlEvent);

    expect(refused.statusCode).toBe(403);
    expect(refused.json()).toMatchObject({ code: "FORBIDDEN" });
  });

  it("lets a view sharee list the links of a list whose other end they can see", async () => {
    await insertCarlLink();

    expect(await linksOf("list", annaList, { userId: carl })).toEqual([
      expect.objectContaining({ id: carlLink, title: "Carl call" }),
    ]);
  });

  it("refuses a view sharee's delete of a link to the shared list with 403", async () => {
    await insertCarlLink();

    expect((await send("DELETE", `/links/${carlLink}`, { userId: carl })).statusCode).toBe(403);
  });

  it("hides a link from a person who cannot see the other end", async () => {
    await insertCarlLink();

    expect(await linksOf("list", annaList, { userId: dana })).toEqual([]);
  });

  it("answers 404 for a list a stranger cannot see, on create and on list", async () => {
    const create = await linkListToEvent(familyList, { userId: stranger });
    expect(create.statusCode).toBe(404);
    expect(create.json()).toMatchObject({ code: "NOT_FOUND" });

    expect((await listOf("list", familyList, { userId: stranger })).statusCode).toBe(404);
  });

  it("answers 404 for an unknown list id", async () => {
    expect((await linkListToEvent(unknownList, owner)).statusCode).toBe(404);
  });

  it("hides the links of a trashed list and shows them after restore", async () => {
    await linkListToEvent(annaList, owner);
    await trashList(annaList);

    expect((await listOf("list", annaList, owner)).statusCode).toBe(404);
    expect((await linkListToEvent(annaList, owner)).statusCode).toBe(404);
    expect(await linksOf("calendar-event", annaEvent, owner)).toEqual([]);

    await restoreList(annaList);

    expect(await linksOf("list", annaList, owner)).toHaveLength(1);
    expect(await linksOf("calendar-event", annaEvent, owner)).toHaveLength(1);
  });

  it("hides a list from a sharee whose share is removed, on list and on create", async () => {
    await linkListToEvent(annaList, owner);
    await db.admin.query(
      "UPDATE relations.linkable_entity_grant SET is_removed = true WHERE entity_type = 'list' AND entity_id = $1 AND grantee_user_id = $2",
      [annaList, dana],
    );

    expect((await listOf("list", annaList, { userId: dana })).statusCode).toBe(404);
    expect((await linkListToEvent(annaList, { userId: dana }, danaEvent)).statusCode).toBe(404);
  });

  it("shows a family list to a member and hides it from a person outside the family", async () => {
    await linkListToEvent(familyList, familyMember, dentist);

    expect(await linksOf("list", familyList, familyMember)).toHaveLength(1);
    expect((await listOf("list", familyList, { userId: stranger })).statusCode).toBe(404);
  });

  it("removes the links the owner made to a list when the list is removed", async () => {
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, user_id, title, source_version, links_governed_by_end) VALUES ('list', $1, $2, 'Gone', 1, true)`,
      [listToRemove, anna],
    );
    await db.admin.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, user_id, created_by)
       VALUES ($1, 'list', $2, 'calendar-event', $3, $4, $4)`,
      [removedLink, listToRemove, annaEvent, anna],
    );

    await listProjectionHandler(db.db, {
      id: randomUUID(),
      type: "list-removed-v1",
      version: 1,
      occurredAt: "2026-12-05T10:00:00.000Z",
      traceId: "trace-under-test",
      familyId: null,
      userId: anna,
      sourceVersion: 2,
      payload: { listId: listToRemove, ownerUserId: anna, ownerFamilyId: null, version: 2 },
    } as unknown as Parameters<typeof listProjectionHandler>[1]);

    const { rows } = await db.admin.query(
      "SELECT link_id FROM relations.cross_entity_link WHERE link_id = $1",
      [removedLink],
    );
    expect(rows).toEqual([]);
  });

  const insertCarlLink = async (): Promise<void> => {
    await db.admin.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, user_id, created_by)
       VALUES ($1, 'list', $2, 'calendar-event', $3, $4, $4)`,
      [carlLink, annaList, carlEvent, carl],
    );
  };
});
