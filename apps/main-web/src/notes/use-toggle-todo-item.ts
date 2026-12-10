// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useMemo, useState } from "react";
import { useToast } from "../toasts/use-toast.js";
import { isVersionConflictError } from "./is-version-conflict-error.js";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import { toggleTodoItem } from "./toggle-todo-item.js";
import { toTodoItemKey } from "./to-todo-item-key.js";
import type { NoteListItem, ToggleTodoState } from "./types.js";

export const useToggleTodoItem = (): ToggleTodoState => {
  const { showToast } = useToast();
  const [pendingKeys, setPendingKeys] = useState<ReadonlySet<string>>(() => new Set());

  const isPending = useCallback(
    (item: NoteListItem, index: number) => pendingKeys.has(toTodoItemKey(item.id, index)),
    [pendingKeys],
  );

  const tick = useCallback(
    async (item: NoteListItem, index: number) => {
      const key = toTodoItemKey(item.id, index);
      setPendingKeys((current) => new Set(current).add(key));
      try {
        await toggleTodoItem(item, index);
        notifyNotesChanged();
        return "ticked" as const;
      } catch (error) {
        if (isVersionConflictError(error)) {
          notifyNotesChanged();
          showToast({ tone: "info", textId: "notes.todo.noteChanged" });
          return "conflict" as const;
        }
        showToast({ tone: "error", textId: "notes.todo.tickFailed" });
        return "failed" as const;
      } finally {
        setPendingKeys((current) => {
          const next = new Set(current);
          next.delete(key);
          return next;
        });
      }
    },
    [showToast],
  );

  return useMemo(() => ({ isPending, tick }), [isPending, tick]);
};
