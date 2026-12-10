// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListQuery, NotesActor } from "../../types.js";
import { toScopeWhere } from "./to-scope-where.js";

export const toNoteFilterWhere = (
  query: NoteListQuery,
  actor: NotesActor,
  taggedNoteIds: readonly string[] | null,
) => ({
  deletedAt: null,
  archived: query.archived,
  ...toScopeWhere(query.scope, actor),
  ...(query.folderId === undefined ? {} : { folderId: query.folderId }),
  ...(query.pinned === undefined ? {} : { pinned: query.pinned }),
  ...(query.hasOpenTodos === undefined
    ? {}
    : { openTodoCount: query.hasOpenTodos ? { gt: 0 } : 0 }),
  ...(query.todo === undefined ? {} : { todo: query.todo }),
  ...(taggedNoteIds === null ? {} : { noteId: { in: [...taggedNoteIds] } }),
});
