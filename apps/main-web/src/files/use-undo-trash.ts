// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useToast } from "../toasts/use-toast.js";
import type { FileListItem } from "./types.js";
import { useRestoreEntry } from "./use-restore-entry.js";

export const useUndoTrash = (onRestored: () => void): ((entry: FileListItem) => void) => {
  const { restore } = useRestoreEntry();
  const { showToast, dismissToast } = useToast();

  const undoTrash = (entry: FileListItem, trashToastId: string) => {
    dismissToast(trashToastId);
    void restore(entry.id).then((restored) => {
      if (restored === null) {
        showToast({ tone: "error", textId: "files.delete.undoFailed" });
        return;
      }
      showToast({
        tone: "success",
        textId: "files.delete.undoDone",
        values: { name: restored.name },
      });
      onRestored();
    });
  };

  return (entry) => {
    const trashToastId = showToast({
      tone: "success",
      textId: "files.delete.notice",
      values: { name: entry.name },
      action: {
        textId: "files.delete.noticeUndo",
        onAction: () => undoTrash(entry, trashToastId),
      },
    });
  };
};
