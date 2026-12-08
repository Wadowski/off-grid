// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NewFolderDialog as SharedNewFolderDialog } from "../../../../forms/new-folder-dialog/new-folder-dialog.js";
import { useCreateNoteFolder } from "../../../../notes/use-create-note-folder.js";
import type { NewFolderDialogProps } from "./types.js";

export const NewFolderDialog = ({ owner, onCreated, onClose }: NewFolderDialogProps) => {
  const { status, errorTextId, create } = useCreateNoteFolder(owner, onCreated);

  return (
    <SharedNewFolderDialog
      status={status}
      errorTextId={errorTextId}
      create={create}
      onClose={onClose}
      testId="notes-new-folder-dialog"
      headingId="notes-new-folder-heading"
    />
  );
};
