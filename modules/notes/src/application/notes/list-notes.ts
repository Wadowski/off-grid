// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { decodeNoteCursor } from "../../domain/notes/decode-note-cursor.js";
import { encodeNoteCursor } from "../../domain/notes/encode-note-cursor.js";
import { noteIdsWithAllTags } from "../../domain/notes/note-ids-with-all-tags.js";
import { afterNoteCursorCondition } from "../../infrastructure/notes/after-note-cursor-condition.js";
import { countNoteRows } from "../../infrastructure/notes/count-note-rows.js";
import { findNoteListRows } from "../../infrastructure/notes/find-note-list-rows.js";
import { findShareRowsForNotes } from "../../infrastructure/notes/find-share-rows-for-notes.js";
import { findTagRowsForNotes } from "../../infrastructure/notes/find-tag-rows-for-notes.js";
import { findTagRowsForTags } from "../../infrastructure/notes/find-tag-rows-for-tags.js";
import { toListOrderBy } from "../../infrastructure/notes/to-list-order-by.js";
import { toNoteFilterWhere } from "../../infrastructure/notes/to-note-filter-where.js";
import { toNoteListItemRecord } from "../../infrastructure/notes/to-note-list-item-record.js";
import type {
  NoteListCursor,
  NoteListOutcome,
  NoteListQuery,
  NotesActor,
  NoteRow,
} from "../../types.js";
import { readAsUser } from "../read-as-user.js";
import { toNoteCursor } from "./to-note-cursor.js";

export const listNotes = (
  db: ModuleDatabase,
  actor: NotesActor,
  query: NoteListQuery,
): Promise<NoteListOutcome> =>
  readAsUser(db, actor, async (tx) => {
    if (query.scope === "family" && actor.familyId === null) {
      return { outcome: "no-family" };
    }
    const cursor = query.cursor === undefined ? null : decodeNoteCursor(query.cursor);
    if (query.cursor !== undefined && !isCursorForQuery(cursor, query)) {
      return { outcome: "invalid-cursor" };
    }
    const taggedNoteIds = await findTaggedNoteIds(tx, query.tag);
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
    const items = await toListItems(tx, pageRows, actor.userId);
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

const toListItems = async (tx: ModuleTransaction, rows: NoteRow[], userId: string) => {
  const noteIds = rows.map((row) => row.noteId);
  const tagRows = await findTagRowsForNotes(tx, noteIds);
  const shareRows = await findShareRowsForNotes(tx, noteIds);
  return rows.map((row) =>
    toNoteListItemRecord(
      row,
      tagRows.filter((tagRow) => tagRow.noteId === row.noteId).map((tagRow) => tagRow.tag),
      shareRows.filter((shareRow) => shareRow.noteId === row.noteId),
      userId,
    ),
  );
};
