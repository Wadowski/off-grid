// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text } from "@offgrid/ui";
import { useRef } from "react";
import { FolderForm } from "../../../../forms/folder-form/folder-form.js";
import { useCreateNoteFolder } from "../../../../notes/use-create-note-folder.js";
import { newFolderDialogContentStyle, newFolderDialogStyle } from "./styles.js";
import type { NewFolderDialogProps } from "./types.js";

export const NewFolderDialog = ({ owner, onCreated, onClose }: NewFolderDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { status, errorTextId, create } = useCreateNoteFolder(owner, onCreated);

  const submit = async (name: string) => {
    const created = await create(name);
    if (created) {
      dialogRef.current?.close();
    }
  };

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy="notes-new-folder-heading"
      dismissOnBackdropClick
      style={newFolderDialogStyle}
      onClose={onClose}
      testId="notes-new-folder-dialog"
    >
      <div style={newFolderDialogContentStyle}>
        <h2 id="notes-new-folder-heading">
          <Text variant="subheading" textId="files.newFolder.heading" />
        </h2>
        <FolderForm
          status={status}
          errorTextId={errorTextId}
          onSubmit={submit}
          onCancel={() => dialogRef.current?.close()}
        />
      </div>
    </Dialog>
  );
};
