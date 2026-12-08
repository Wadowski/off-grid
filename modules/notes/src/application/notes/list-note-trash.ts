// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { decodeNoteTrashCursor } from "../../domain/notes/decode-note-trash-cursor.js";
import { afterTrashCursorCondition } from "../../infrastructure/notes/after-trash-cursor-condition.js";
import { countNoteRows } from "../../infrastructure/notes/count-note-rows.js";
import { findNoteListRows } from "../../infrastructure/notes/find-note-list-rows.js";
import { toTrashFilterWhere } from "../../infrastructure/notes/to-trash-filter-where.js";
import { toTrashOrderBy } from "../../infrastructure/notes/to-trash-order-by.js";
import type { NoteTrashListOutcome, NoteTrashListQuery, NotesActor } from "../../types.js";
import { readAsUser } from "../read-as-user.js";
import { nextTrashCursor } from "./next-trash-cursor.js";
import { toNoteListItems } from "./to-note-list-items.js";

export const listNoteTrash = (
  db: ModuleDatabase,
  actor: NotesActor,
  query: NoteTrashListQuery,
): Promise<NoteTrashListOutcome> =>
  readAsUser(db, actor, async (tx): Promise<NoteTrashListOutcome> => {
    const cursor = query.cursor === undefined ? null : decodeNoteTrashCursor(query.cursor);
    if (query.cursor !== undefined && cursor === null) {
      return { outcome: "invalid-cursor" };
    }
    const where = toTrashFilterWhere(actor);
    const pageWhere = cursor === null ? where : { AND: [where, afterTrashCursorCondition(cursor)] };
    const rows = await findNoteListRows(tx, pageWhere, toTrashOrderBy(), query.limit + 1);
    const pageRows = rows.slice(0, query.limit);
    const nextCursor = nextTrashCursor(rows, query.limit);
    const total = await countNoteRows(tx, where);
    const items = await toNoteListItems(tx, pageRows, actor.userId);
    return { outcome: "found", value: { items, nextCursor, total } };
  });
