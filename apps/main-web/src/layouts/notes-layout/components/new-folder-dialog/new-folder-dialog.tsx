// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { NewFolderDialog as SharedNewFolderDialog } from "../../../../forms/new-folder-dialog/new-folder-dialog.js";
import { useCreateNoteFolder } from "../../../../notes/use-create-note-folder.js";
import type { NewFolderDialogProps } from "./types.js";

export const NewFolderDialog = ({
  owner,
  parentId,
  parentName,
  onCreated,
  onClose,
}: NewFolderDialogProps) => {
  const { status, errorTextId, create } = useCreateNoteFolder(owner, parentId, onCreated);

  return (
    <SharedNewFolderDialog
      status={status}
      errorTextId={errorTextId}
      create={create}
      onClose={onClose}
      testId="notes-new-folder-dialog"
      headingId="notes-new-folder-heading"
      description={
        parentName === null ? (
          <Text variant="caption" textId="notes.folder.inRoot" />
        ) : (
          <Text variant="caption" textId="notes.folder.inFolder" values={{ name: parentName }} />
        )
      }
    />
  );
};
