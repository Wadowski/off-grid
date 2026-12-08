// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import type { ActingContext, NoteAccessRecord } from "../../types.js";
import { setLinkContext } from "../cross-entity-links/set-link-context.js";
import { findNoteAccesses } from "./find-note-accesses.js";

describe("note accesses", { timeout: 120_000 }, () => {
  let db: RelationsTestDatabase;
  const familyId = randomUUID();
  const anna = randomUUID();
  const ben = randomUUID();
  const carl = randomUUID();
  const dana = randomUUID();
  const outsider = randomUUID();
  const familyNote = randomUUID();
  const annaNote = randomUUID();
  const annaFolder = randomUUID();

  beforeAll(async () => {
    db = await startRelationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  });

  beforeEach(async () => {
    await db.reset();
    await db.admin.query(
      `INSERT INTO relations.family_member (family_id, user_id, source_version, is_member) VALUES
         ($1, $2, 1, true), ($1, $3, 1, true)`,
      [familyId, anna, ben],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_note (note_id, family_id, user_id, title, folder_id, source_version) VALUES
         ($1, $2, NULL, 'Family plan', NULL, 1),
         ($3, NULL, $4, '', $5, 1)`,
      [familyNote, familyId, annaNote, anna, annaFolder],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_note_folder (folder_id, user_id, parent_id, source_version) VALUES
         ($1, $2, NULL, 1)`,
      [annaFolder, anna],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_note_share (note_id, shared_with_user_id, user_id, access_type, source_version) VALUES
         ($1, $2, $3, 'edit', 1),
         ($1, $4, $3, 'view', 1)`,
      [annaNote, dana, anna, carl],
    );
  });

  const accessesOf = (
    acting: ActingContext,
    noteIds: readonly string[],
  ): Promise<NoteAccessRecord[]> =>
    db.db.$transaction(async (tx) => {
      await setLinkContext(tx, acting);
      return findNoteAccesses(tx, noteIds, acting);
    });

  const levelOf = async (acting: ActingContext, noteId: string): Promise<string | undefined> =>
    (await accessesOf(acting, [noteId]))[0]?.access;

  it("gives the owner of a personal note the owner level and its title", async () => {
    expect(await accessesOf({ userId: anna, familyId: null }, [annaNote])).toEqual([
      { noteId: annaNote, title: "", access: "owner" },
    ]);
  });

  it("gives a family member the owner level of a family note, and an outsider none", async () => {
    expect(await levelOf({ userId: ben, familyId }, familyNote)).toBe("owner");
    expect(await levelOf({ userId: outsider, familyId: null }, familyNote)).toBeUndefined();
  });

  it("gives a sharee the level of the share, and an unrelated user none", async () => {
    expect(await levelOf({ userId: dana, familyId: null }, annaNote)).toBe("edit");
    expect(await levelOf({ userId: carl, familyId: null }, annaNote)).toBe("view");
    expect(await levelOf({ userId: outsider, familyId: null }, annaNote)).toBeUndefined();
  });

  it("hides a note from a sharee whose share is removed", async () => {
    await db.admin.query(
      "UPDATE relations.linkable_note_share SET is_removed = true WHERE note_id = $1 AND shared_with_user_id = $2",
      [annaNote, carl],
    );

    expect(await levelOf({ userId: carl, familyId: null }, annaNote)).toBeUndefined();
  });

  it("hides a trashed note and shows it again after restore", async () => {
    await db.admin.query(
      "UPDATE relations.linkable_note SET deleted_at = now() WHERE note_id = $1",
      [annaNote],
    );
    expect(await levelOf({ userId: anna, familyId: null }, annaNote)).toBeUndefined();

    await db.admin.query(
      "UPDATE relations.linkable_note SET deleted_at = NULL WHERE note_id = $1",
      [annaNote],
    );
    expect(await levelOf({ userId: anna, familyId: null }, annaNote)).toBe("owner");
  });

  it("hides a note whose folder is trashed and shows it again after the folder is restored", async () => {
    await db.admin.query(
      "UPDATE relations.linkable_note_folder SET deleted_at = now() WHERE folder_id = $1",
      [annaFolder],
    );
    expect(await levelOf({ userId: anna, familyId: null }, annaNote)).toBeUndefined();

    await db.admin.query(
      "UPDATE relations.linkable_note_folder SET deleted_at = NULL WHERE folder_id = $1",
      [annaFolder],
    );
    expect(await levelOf({ userId: anna, familyId: null }, annaNote)).toBe("owner");
  });

  it("hides a note whose folder row is missing", async () => {
    await db.admin.query("DELETE FROM relations.linkable_note_folder WHERE folder_id = $1", [
      annaFolder,
    ]);

    expect(await levelOf({ userId: anna, familyId: null }, annaNote)).toBeUndefined();
  });

  it("walks a chain of five folders and hides a note under six", async () => {
    const chain = [
      randomUUID(),
      randomUUID(),
      randomUUID(),
      randomUUID(),
      randomUUID(),
      randomUUID(),
    ];
    await db.admin.query(
      `INSERT INTO relations.linkable_note_folder (folder_id, user_id, parent_id, source_version) VALUES
         ($1, $2, NULL, 1), ($3, $2, $1, 1), ($4, $2, $3, 1), ($5, $2, $4, 1), ($6, $2, $5, 1), ($7, $2, $6, 1)`,
      [chain[0], anna, chain[1], chain[2], chain[3], chain[4], chain[5]],
    );
    const fiveDeepNote = randomUUID();
    const sixDeepNote = randomUUID();
    await db.admin.query(
      `INSERT INTO relations.linkable_note (note_id, user_id, title, folder_id, source_version) VALUES
         ($1, $2, 'Five deep', $3, 1), ($4, $2, 'Six deep', $5, 1)`,
      [fiveDeepNote, anna, chain[4], sixDeepNote, chain[5]],
    );

    expect(await levelOf({ userId: anna, familyId: null }, fiveDeepNote)).toBe("owner");
    expect(await levelOf({ userId: anna, familyId: null }, sixDeepNote)).toBeUndefined();
  });

  it("returns nothing for an empty list of notes", async () => {
    expect(await accessesOf({ userId: anna, familyId: null }, [])).toEqual([]);
  });
});
