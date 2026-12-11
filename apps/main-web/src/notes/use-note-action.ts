// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { useToast } from "../toasts/use-toast.js";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import type { NoteActionState, NoteActionStatus, RunNoteActionInput } from "./types.js";

export const useNoteAction = (): NoteActionState => {
  const [status, setStatus] = useState<NoteActionStatus>("idle");
  const { showToast } = useToast();

  const run = useCallback(
    async <T>({ action, successTextId }: RunNoteActionInput<T>): Promise<T | null> => {
      setStatus("saving");
      try {
        const result = await action();
        setStatus("idle");
        notifyNotesChanged();
        if (successTextId !== undefined) {
          showToast({ tone: "success", textId: successTextId });
        }
        return result;
      } catch {
        setStatus("failed");
        showToast({ tone: "error", textId: "notes.actions.failed" });
        return null;
      }
    },
    [showToast],
  );

  return { status, run };
};
