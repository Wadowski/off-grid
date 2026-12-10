// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { ApiError } from "@offgrid/api-client";
import type { CreateFolderStatus, FilesErrorTextId } from "../files/types.js";
import { useToast } from "../toasts/use-toast.js";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import { renameNoteFolder } from "./rename-note-folder.js";
import { toOwnerScope } from "./to-owner-scope.js";
import type { NoteOwner, RenameNoteFolderState } from "./types.js";

const DUPLICATE_NAME_STATUS = 409;

export const useRenameNoteFolder = (
  owner: NoteOwner,
  onRenamed: () => void,
): RenameNoteFolderState => {
  const [status, setStatus] = useState<CreateFolderStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<FilesErrorTextId | null>(null);
  const { showToast } = useToast();

  const rename = useCallback(
    async (folderId: string, name: string): Promise<boolean> => {
      const { familyId } = toOwnerScope(owner);
      setStatus("submitting");
      setErrorTextId(null);
      try {
        await renameNoteFolder(folderId, name, familyId);
        setStatus("idle");
        notifyNotesChanged();
        showToast({ tone: "success", textId: "notes.folder.renamed" });
        onRenamed();
        return true;
      } catch (error) {
        setErrorTextId(
          error instanceof ApiError && error.status === DUPLICATE_NAME_STATUS
            ? "files.errors.nameTaken"
            : "files.errors.failed",
        );
        setStatus("failed");
        return false;
      }
    },
    [owner, onRenamed, showToast],
  );

  return { status, errorTextId, rename };
};
