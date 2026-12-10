// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteOwner, NotesListPage, TodoSourceState } from "./types.js";

export const toTodoSourceState = (owner: NoteOwner, page: NotesListPage): TodoSourceState => ({
  owner,
  items: page.items,
  total: page.total,
  nextCursor: page.nextCursor,
});
