// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { compareTodoNotes } from "./compare-todo-notes.js";
import type { NoteListItem } from "./types.js";

export const mergeTodoPages = (pages: readonly (readonly NoteListItem[])[]): NoteListItem[] =>
  pages.flat().sort(compareTodoNotes);
