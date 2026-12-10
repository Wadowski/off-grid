// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text } from "@offgrid/ui";
import { RENAME_ENTRY_FORM_COPY } from "../../../../forms/folder-form/constants.js";
import { FolderForm } from "../../../../forms/folder-form/folder-form.js";
import { useRenameNoteFolder } from "../../../../notes/use-rename-note-folder.js";
import type { RenameFolderDialogProps } from "./types.js";

const noop = (): void => undefined;

export const RenameFolderDialog = ({ folder, owner, onClose }: RenameFolderDialogProps) => {
  const { status, errorTextId, rename } = useRenameNoteFolder(owner, noop);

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
    <Dialog
      labelledBy="rename-folder-heading"
      dismissOnBackdropClick
      onClose={onClose}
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
        />
      </div>
    </Dialog>
  );
};
