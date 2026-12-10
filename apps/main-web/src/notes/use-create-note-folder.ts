// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import type { CreateFolderStatus, FilesErrorTextId } from "../files/types.js";
import { useToast } from "../toasts/use-toast.js";
import { createNoteFolder } from "./create-note-folder.js";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import { toOwnerScope } from "./to-owner-scope.js";
import type { CreateNoteFolderState, NoteOwner } from "./types.js";

export const useCreateNoteFolder = (
  owner: NoteOwner,
  parentId: string | null,
  onCreated: () => void,
): CreateNoteFolderState => {
  const [status, setStatus] = useState<CreateFolderStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<FilesErrorTextId | null>(null);
  const { showToast } = useToast();

  const create = useCallback(
    async (name: string): Promise<boolean> => {
      setStatus("submitting");
      setErrorTextId(null);
      try {
        await createNoteFolder(toOwnerScope(owner), name, parentId);
        setStatus("idle");
        notifyNotesChanged();
        showToast({ tone: "success", textId: "notes.folder.created" });
        onCreated();
        return true;
      } catch {
        setErrorTextId("files.errors.failed");
        setStatus("failed");
        return false;
      }
    },
    [owner, parentId, onCreated, showToast],
  );

  return { status, errorTextId, create };
};
