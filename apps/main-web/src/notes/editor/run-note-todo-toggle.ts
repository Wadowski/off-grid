// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { applyTodoToggle } from "./apply-todo-toggle.js";
import { canToggleTodo } from "./can-toggle-todo.js";
import { commitEditorData } from "./commit-editor-data.js";
import { isVersionConflict } from "./is-version-conflict.js";
import { patchEditorData } from "./patch-editor-data.js";
import { toAdoptedTodoData } from "./to-adopted-todo-data.js";
import { toOptimisticTodoData } from "./to-optimistic-todo-data.js";
import { toRolledBackTodoData } from "./to-rolled-back-todo-data.js";
import { toSaveRequest } from "./to-save-request.js";
import type { NoteTodoDeps } from "../types.js";

export const runNoteTodoToggle = async (
  deps: NoteTodoDeps,
  todoIndex: number,
  checked: boolean,
): Promise<void> => {
  const { store, noteId, familyId, toggleNoteTodo, notifyChanged, save, reloadAfterConflict } =
    deps;
  const current = store.data.current;
  if (current.saved === null || !canToggleTodo(current)) {
    return;
  }
  const savedVersion = current.saved.version;
  const savedContent = current.saved.content;
  const optimisticContent = applyTodoToggle(current.draft.content, todoIndex, checked);
  if (optimisticContent === current.draft.content) {
    return;
  }
  patchEditorData(store, toOptimisticTodoData(current, optimisticContent));
  try {
    const note = await toggleNoteTodo(
      noteId,
      todoIndex,
      { checked, expectedVersion: savedVersion },
      familyId,
    );
    notifyChanged();
    const adopted = toAdoptedTodoData(store.data.current, note, optimisticContent);
    commitEditorData(store, adopted);
    if (adopted.saved !== null && toSaveRequest(adopted.draft, adopted.saved) !== null) {
      await save();
    }
  } catch (error) {
    patchEditorData(
      store,
      toRolledBackTodoData(store.data.current, optimisticContent, savedContent),
    );
    if (isVersionConflict(error)) {
      reloadAfterConflict();
    }
  }
};
