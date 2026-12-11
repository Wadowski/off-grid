// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text } from "@offgrid/ui";
import { useRef } from "react";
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

  const submit = async (name: string) => {
    const created = await create(name);
    if (created) {
      dialogRef.current?.close();
    }
  };

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy={headingId}
      dismissOnBackdropClick
      style={newFolderDialogStyle}
      onClose={onClose}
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
        />
      </div>
    </Dialog>
  );
};
