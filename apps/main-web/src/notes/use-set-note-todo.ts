// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { clearNoteTodo } from "./clear-note-todo.js";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import { setNoteTodo } from "./set-note-todo.js";
import type { NoteTodoState, NoteTodoStatus } from "./types.js";

export const useSetNoteTodo = (): NoteTodoState => {
  const [status, setStatus] = useState<NoteTodoStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<NoteTodoState["errorTextId"]>(null);

  const run = useCallback(async (action: () => Promise<unknown>): Promise<boolean> => {
    setStatus("saving");
    setErrorTextId(null);
    try {
      await action();
      setStatus("idle");
      notifyNotesChanged();
      return true;
    } catch {
      setErrorTextId("notes.todo.saveFailed");
      setStatus("failed");
      return false;
    }
  }, []);

  const set = useCallback(
    (noteId: string, familyId: string | undefined, dueOn: string | null) =>
      run(() => setNoteTodo(noteId, dueOn, familyId)),
    [run],
  );

  const clear = useCallback(
    (noteId: string, familyId: string | undefined) => run(() => clearNoteTodo(noteId, familyId)),
    [run],
  );

  return { status, errorTextId, set, clear };
};
