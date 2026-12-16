// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NotesListEmptyCopy, NotesListEmptyProps } from "./types.js";

export const notesListEmptyCopy: Readonly<
  Record<NotesListEmptyProps["variant"], NotesListEmptyCopy>
> = {
  collection: { titleTextId: "notes.list.empty", hintTextId: "notes.list.emptyHint" },
  todo: { titleTextId: "notes.todo.emptyTitle", hintTextId: "notes.todo.emptyBody" },
  noMatch: { titleTextId: "notes.list.noMatch" },
};
