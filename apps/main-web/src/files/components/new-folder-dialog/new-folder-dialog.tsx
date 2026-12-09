// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NewFolderDialog as SharedNewFolderDialog } from "../../../forms/new-folder-dialog/new-folder-dialog.js";
import { useCreateFolder } from "../../use-create-folder.js";
import type { NewFolderDialogProps } from "./types.js";

export const NewFolderDialog = ({
  driveId,
  parentId,
  onCreated,
  onClose,
}: NewFolderDialogProps) => {
  const { status, errorTextId, create } = useCreateFolder(driveId, parentId);

  const createAndReport = async (name: string): Promise<boolean> => {
    const entry = await create(name);
    if (entry === null) {
      return false;
    }
    onCreated();
    return true;
  };

  return (
    <SharedNewFolderDialog
      status={status}
      errorTextId={errorTextId}
      create={createAndReport}
      onClose={onClose}
      testId="new-folder-dialog"
      headingId="new-folder-heading"
    />
  );
};
