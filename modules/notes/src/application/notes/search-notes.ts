// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { decodeNoteSearchCursor } from "../../domain/notes/decode-note-search-cursor.js";
import { encodeNoteSearchCursor } from "../../domain/notes/encode-note-search-cursor.js";
import { keepRankedIds } from "../../domain/notes/keep-ranked-ids.js";
import { toSearchQuery } from "../../domain/notes/to-search-query.js";
import { toSearchQueryDigest } from "../../domain/notes/to-search-query-digest.js";
import { findNoteIdsMatchingFilter } from "../../infrastructure/notes/find-note-ids-matching-filter.js";
import { findNoteRowsByIds } from "../../infrastructure/notes/find-note-rows-by-ids.js";
import { findSearchMatchIds } from "../../infrastructure/notes/find-search-match-ids.js";
import { toNoteFilterWhere } from "../../infrastructure/notes/to-note-filter-where.js";
import type { NoteListQuery, NoteListOutcome, NotesActor } from "../../types.js";
import { toNoteListItems } from "./to-note-list-items.js";

export const searchNotes = async (
  tx: ModuleTransaction,
  actor: NotesActor,
  query: NoteListQuery,
  text: string,
  taggedNoteIds: readonly string[] | null,
): Promise<NoteListOutcome> => {
  const queryDigest = toSearchQueryDigest(text);
  const cursor = query.cursor === undefined ? null : decodeNoteSearchCursor(query.cursor);
  if (query.cursor !== undefined && (cursor === null || cursor.queryDigest !== queryDigest)) {
    return { outcome: "invalid-cursor" };
  }
  const tsquery = toSearchQuery(text);
  if (tsquery === null) {
    return { outcome: "found", value: { items: [], nextCursor: null, total: 0 } };
  }
  const offset = cursor?.offset ?? 0;
  const rankedIds = await findSearchMatchIds(tx, tsquery);
  const matchedIds = await findNoteIdsMatchingFilter(
    tx,
    toNoteFilterWhere(query, actor, taggedNoteIds),
    rankedIds,
  );
  const orderedIds = keepRankedIds(rankedIds, matchedIds);
  const pageIds = orderedIds.slice(offset, offset + query.limit);
  const rowsById = new Map(
    (await findNoteRowsByIds(tx, pageIds)).map((row) => [row.noteId, row] as const),
  );
  const pageRows = pageIds.flatMap((noteId) => rowsById.get(noteId) ?? []);
  const nextOffset = offset + query.limit;
  const nextCursor =
    nextOffset < orderedIds.length
      ? encodeNoteSearchCursor({ kind: "search", offset: nextOffset, queryDigest })
      : null;
  return {
    outcome: "found",
    value: {
      items: await toNoteListItems(tx, pageRows, actor.userId),
      nextCursor,
      total: orderedIds.length,
    },
  };
};
