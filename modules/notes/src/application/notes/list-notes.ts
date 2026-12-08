// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { decodeNoteCursor } from "../../domain/notes/decode-note-cursor.js";
import { encodeNoteCursor } from "../../domain/notes/encode-note-cursor.js";
import { noteIdsWithAllTags } from "../../domain/notes/note-ids-with-all-tags.js";
import { afterNoteCursorCondition } from "../../infrastructure/notes/after-note-cursor-condition.js";
import { countNoteRows } from "../../infrastructure/notes/count-note-rows.js";
import { findNoteListRows } from "../../infrastructure/notes/find-note-list-rows.js";
import { findTagRowsForTags } from "../../infrastructure/notes/find-tag-rows-for-tags.js";
import { toListOrderBy } from "../../infrastructure/notes/to-list-order-by.js";
import { toNoteFilterWhere } from "../../infrastructure/notes/to-note-filter-where.js";
import { searchNotes } from "./search-notes.js";
import type { NoteListCursor, NoteListOutcome, NoteListQuery, NotesActor } from "../../types.js";
import { readAsUser } from "../read-as-user.js";
import { toNoteCursor } from "./to-note-cursor.js";
import { toNoteListItems } from "./to-note-list-items.js";

export const listNotes = (
  db: ModuleDatabase,
  actor: NotesActor,
  query: NoteListQuery,
): Promise<NoteListOutcome> =>
  readAsUser(db, actor, async (tx) => {
    if (query.scope === "family" && actor.familyId === null) {
      return { outcome: "no-family" };
    }
    const taggedNoteIds = await findTaggedNoteIds(tx, query.tag);
    if (query.q !== undefined) {
      return searchNotes(tx, actor, query, query.q, taggedNoteIds);
    }
    const cursor = query.cursor === undefined ? null : decodeNoteCursor(query.cursor);
    if (query.cursor !== undefined && !isCursorForQuery(cursor, query)) {
      return { outcome: "invalid-cursor" };
    }
    const where = toNoteFilterWhere(query, actor, taggedNoteIds);
    const pageWhere = cursor === null ? where : { AND: [where, afterNoteCursorCondition(cursor)] };
    const rows = await findNoteListRows(
      tx,
      pageWhere,
      toListOrderBy(query.sort, query.direction),
      query.limit + 1,
    );
    const pageRows = rows.slice(0, query.limit);
    const lastRow = pageRows.at(-1);
    const nextCursor =
      rows.length > query.limit && lastRow !== undefined
        ? encodeNoteCursor(toNoteCursor(lastRow, query))
        : null;
    const total = await countNoteRows(tx, where);
    const items = await toNoteListItems(tx, pageRows, actor.userId);
    return { outcome: "found", value: { items, nextCursor, total } };
  });

const isCursorForQuery = (
  cursor: NoteListCursor | null,
  query: NoteListQuery,
): cursor is NoteListCursor =>
  cursor !== null && cursor.sort === query.sort && cursor.direction === query.direction;

const findTaggedNoteIds = async (
  tx: ModuleTransaction,
  tags: NoteListQuery["tag"],
): Promise<string[] | null> => {
  if (tags === undefined) {
    return null;
  }
  return noteIdsWithAllTags(await findTagRowsForTags(tx, tags), tags);
};
