// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listTodoNotesPage } from "./list-todo-notes-page.js";
import { toTodoSourceState } from "./to-todo-source-state.js";
import type { TodoSourceState } from "./types.js";

export const loadTodoNextPages = (
  sources: readonly TodoSourceState[],
): Promise<TodoSourceState[]> =>
  Promise.all(
    sources.map(async (source) => {
      if (source.nextCursor === null) {
        return source;
      }
      const page = await listTodoNotesPage(source.owner, source.nextCursor);
      const next = toTodoSourceState(source.owner, page);
      return { ...next, items: [...source.items, ...next.items] };
    }),
  );
