// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { Context, TestDatabase } from "../test/types.js";

const inContext = async <Result>(
  pool: Pool,
  viewer: Context,
  run: (client: PoolClient) => Promise<Result>,
): Promise<Result> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (viewer.familyId) {
      await client.query("SELECT set_config('app.family_id', $1, true)", [viewer.familyId]);
    }
    if (viewer.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [viewer.userId]);
    }
    const result = await run(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const visibleLinkIds = (pool: Pool, viewer: Context): Promise<string[]> =>
  inContext(pool, viewer, async (client) => {
    const { rows } = await client.query<{ link_id: string }>(
      "SELECT link_id FROM relations.cross_entity_link ORDER BY link_id",
    );
    return rows.map((row) => row.link_id).sort();
  });

const deleteLinkAs = (pool: Pool, viewer: Context, linkId: string): Promise<number> =>
  inContext(pool, viewer, async (client) => {
    const result = await client.query(
      "DELETE FROM relations.cross_entity_link WHERE link_id = $1",
      [linkId],
    );
    return result.rowCount ?? 0;
  });

describe("relations links with a note end", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Pool;

  const familyHome = randomUUID();
  const familyOther = randomUUID();
  const anna = randomUUID();
  const ben = randomUUID();
  const carl = randomUUID();
  const dana = randomUUID();
  const familyNote = randomUUID();
  const annaNote = randomUUID();
  const annaNoteViewedByCarl = randomUUID();
  const annaNoteEditedByDana = randomUUID();
  const eventId = randomUUID();

  const familyLink = randomUUID();
  const annaLink = randomUUID();
  const carlViewLink = randomUUID();
  const danaEditLink = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    app = db.connectPool();
    await db.admin.query(
      `INSERT INTO relations.family_member (family_id, user_id, source_version, is_member) VALUES
         ($1, $2, 1, true), ($1, $3, 1, true), ($4, $5, 1, true)`,
      [familyHome, anna, ben, familyOther, carl],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_note (note_id, family_id, user_id, title, source_version) VALUES
         ($1, $2, NULL, 'Family plan', 1),
         ($3, NULL, $4, 'Anna notes', 1),
         ($5, NULL, $4, 'Viewed by Carl', 1),
         ($6, NULL, $4, 'Edited by Dana', 1)`,
      [familyNote, familyHome, annaNote, anna, annaNoteViewedByCarl, annaNoteEditedByDana],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_note_share (note_id, shared_with_user_id, family_id, user_id, access_type, source_version) VALUES
         ($1, $2, NULL, $3, 'view', 1),
         ($4, $5, NULL, $3, 'edit', 1)`,
      [annaNoteViewedByCarl, carl, anna, annaNoteEditedByDana, dana],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, source_version, links_governed_by_end) VALUES
         ('note', $1, $2, NULL, 'Family plan', 1, true),
         ('note', $3, NULL, $4, 'Anna notes', 1, true),
         ('note', $5, NULL, $4, 'Viewed by Carl', 1, true),
         ('note', $6, NULL, $4, 'Edited by Dana', 1, true)`,
      [familyNote, familyHome, annaNote, anna, annaNoteViewedByCarl, annaNoteEditedByDana],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity_grant (entity_type, entity_id, grantee_user_id, family_id, user_id, access_type, source_version) VALUES
         ('note', $1, $2, NULL, $3, 'view', 1),
         ('note', $4, $5, NULL, $3, 'edit', 1)`,
      [annaNoteViewedByCarl, carl, anna, annaNoteEditedByDana, dana],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, source_version) VALUES
         ('calendar-event', $1, NULL, $2, 'Dentist', 1)`,
      [eventId, anna],
    );
    await db.admin.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, family_id, user_id, created_by) VALUES
         ($1, 'note', $2, 'calendar-event', $3, $4, NULL, $5),
         ($6, 'note', $7, 'calendar-event', $3, NULL, $8, $8),
         ($9, 'note', $10, 'calendar-event', $3, NULL, $11, $11),
         ($12, 'note', $13, 'calendar-event', $3, NULL, $14, $14)`,
      [
        familyLink,
        familyNote,
        eventId,
        familyHome,
        ben,
        annaLink,
        annaNote,
        anna,
        carlViewLink,
        annaNoteViewedByCarl,
        carl,
        danaEditLink,
        annaNoteEditedByDana,
        dana,
      ],
    );
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("accepts a note as a link end and refuses a malformed end type", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, user_id, created_by)
         VALUES ($1, 'note', $2, 'file', $3, $4, $4)`,
        [randomUUID(), annaNote, randomUUID(), anna],
      ),
    ).resolves.toBeDefined();
    await expect(
      db.admin.query(
        `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, user_id, created_by)
         VALUES ($1, 'Bad Type', $2, 'file', $3, $4, $4)`,
        [randomUUID(), randomUUID(), randomUUID(), anna],
      ),
    ).rejects.toThrow();
  });

  it("shows a family note link to a family member and not to a stranger", async () => {
    expect(await visibleLinkIds(app, { familyId: familyHome })).toContain(familyLink);
    expect(await visibleLinkIds(app, { familyId: familyOther })).not.toContain(familyLink);
  });

  it("shows a personal note link to its owner and to a view sharee of that note", async () => {
    expect(await visibleLinkIds(app, { userId: anna })).toContain(annaLink);
    expect(await visibleLinkIds(app, { userId: carl })).toContain(carlViewLink);
    expect(await visibleLinkIds(app, { userId: carl })).not.toContain(annaLink);
  });

  it("hides a note from a sharee whose share is removed, so the link end is hidden with it", async () => {
    await db.admin.query(
      "UPDATE relations.linkable_note_share SET is_removed = true WHERE note_id = $1 AND shared_with_user_id = $2",
      [annaNoteViewedByCarl, carl],
    );

    const notes = await inContext(app, { userId: carl }, async (client) => {
      const { rows } = await client.query<{ note_id: string }>(
        "SELECT note_id FROM relations.linkable_note",
      );
      return rows.map((row) => row.note_id);
    });
    expect(notes).not.toContain(annaNoteViewedByCarl);

    await db.admin.query(
      "UPDATE relations.linkable_note_share SET is_removed = false WHERE note_id = $1 AND shared_with_user_id = $2",
      [annaNoteViewedByCarl, carl],
    );
  });

  it("lets the owner of a note delete a link another person made to it", async () => {
    expect(await deleteLinkAs(app, { userId: anna }, carlViewLink)).toBe(1);
  });

  it("lets an edit sharee delete a link another person made to the shared note", async () => {
    const annaLinkToEditedNote = randomUUID();
    await db.admin.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, user_id, created_by)
       VALUES ($1, 'note', $2, 'file', $3, $4, $4)`,
      [annaLinkToEditedNote, annaNoteEditedByDana, randomUUID(), anna],
    );

    expect(await deleteLinkAs(app, { userId: dana }, annaLink)).toBe(0);
    expect(await deleteLinkAs(app, { userId: dana }, annaLinkToEditedNote)).toBe(1);
  });

  it("refuses a view sharee's delete of a link another person made to the shared note", async () => {
    const otherLink = randomUUID();
    await db.admin.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, user_id, created_by)
       VALUES ($1, 'note', $2, 'file', $3, $4, $4)`,
      [otherLink, annaNoteViewedByCarl, randomUUID(), anna],
    );

    expect(await deleteLinkAs(app, { userId: carl }, otherLink)).toBe(0);
  });

  it("refuses a stranger's delete of a family note link", async () => {
    expect(await deleteLinkAs(app, { familyId: familyOther }, familyLink)).toBe(0);
  });
});
