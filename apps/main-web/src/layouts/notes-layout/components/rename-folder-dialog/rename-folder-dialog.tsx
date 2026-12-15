// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { DiscardChangesDialog } from "../../../../forms/discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../../../../forms/discard-changes-dialog/use-discard-guard.js";
import { RENAME_ENTRY_FORM_COPY } from "../../../../forms/folder-form/constants.js";
import { FolderForm } from "../../../../forms/folder-form/folder-form.js";
import { useRenameNoteFolder } from "../../../../notes/use-rename-note-folder.js";
import type { RenameFolderDialogProps } from "./types.js";

const noop = (): void => undefined;

export const RenameFolderDialog = ({ folder, owner, onClose }: RenameFolderDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { status, errorTextId, rename } = useRenameNoteFolder(owner, noop);
  const [dirty, setDirty] = useState(false);
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty,
    close: () => dialogRef.current?.close(),
  });

  const submit = async (name: string) => {
    if (name === folder.name) {
      onClose();
      return;
    }
    const renamed = await rename(folder.id, name);
    if (renamed) {
      onClose();
    }
  };

  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        labelledBy="rename-folder-heading"
        onClose={onClose}
        onDismissRequest={requestClose}
        testId="rename-folder-dialog"
      >
        <div>
          <div id="rename-folder-heading">
            <Text variant="subheading" textId="files.rename.headingFolder" />
          </div>
          <FolderForm
            copy={RENAME_ENTRY_FORM_COPY}
            initialName={folder.name}
            status={status}
            errorTextId={errorTextId}
            onSubmit={submit}
            onCancel={onClose}
            onDirtyChange={setDirty}
          />
        </div>
      </Dialog>
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
