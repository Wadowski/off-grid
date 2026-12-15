// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { DiscardChangesDialog } from "../discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../discard-changes-dialog/use-discard-guard.js";
import { FolderForm } from "../folder-form/folder-form.js";
import { newFolderDialogContentStyle, newFolderDialogStyle } from "./styles.js";
import type { NewFolderDialogProps } from "./types.js";

export const NewFolderDialog = ({
  status,
  errorTextId,
  create,
  onClose,
  testId,
  headingId,
  description,
}: NewFolderDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [dirty, setDirty] = useState(false);
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty,
    close: () => dialogRef.current?.close(),
  });

  const submit = async (name: string) => {
    const created = await create(name);
    if (created) {
      dialogRef.current?.close();
    }
  };

  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        labelledBy={headingId}
        style={newFolderDialogStyle}
        onClose={onClose}
        onDismissRequest={requestClose}
        testId={testId}
      >
        <div style={newFolderDialogContentStyle}>
          <Text variant="subheading" textId="files.newFolder.heading" id={headingId} />
          {description}
          <FolderForm
            status={status}
            errorTextId={errorTextId}
            onSubmit={submit}
            onCancel={() => dialogRef.current?.close()}
            onDirtyChange={setDirty}
          />
        </div>
      </Dialog>
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
