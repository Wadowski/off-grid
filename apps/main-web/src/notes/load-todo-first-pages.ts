// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listTodoNotesPage } from "./list-todo-notes-page.js";
import { toTodoSourceState } from "./to-todo-source-state.js";
import type { NoteOwner, TodoSourceState } from "./types.js";

export const loadTodoFirstPages = (owners: readonly NoteOwner[]): Promise<TodoSourceState[]> =>
  Promise.all(
    owners.map(async (owner) => toTodoSourceState(owner, await listTodoNotesPage(owner, null))),
  );
