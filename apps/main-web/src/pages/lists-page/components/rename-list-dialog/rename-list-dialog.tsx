// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { DiscardChangesDialog } from "../../../../forms/discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../../../../forms/discard-changes-dialog/use-discard-guard.js";
import { RENAME_LIST_FORM_COPY } from "../../../../forms/list-form/constants.js";
import { ListTitleForm } from "../../../../forms/list-form/list-title-form.js";
import { useListMentionables } from "../../../../lists/mentions/use-list-mentionables.js";
import { useRenameList } from "../../../../lists/use-rename-list.js";
import {
  newFolderDialogContentStyle as renameListDialogContentStyle,
  newFolderDialogStyle as renameListDialogStyle,
} from "../../../../forms/new-folder-dialog/styles.js";
import type { RenameListDialogProps } from "./types.js";

export const RenameListDialog = ({ list, onChanged, onClose }: RenameListDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [initialTitle] = useState(list.title);
  const [dirty, setDirty] = useState(false);
  const { status, errorTextId, rename } = useRenameList(list, onChanged);
  const mentionables = useListMentionables(list.id);
  const close = () => dialogRef.current?.close();
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({ dirty, close });

  const submit = async (title: string) => {
    if (title === list.title || (await rename(title))) {
      close();
    }
  };

  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        labelledBy="rename-list-heading"
        style={renameListDialogStyle}
        onClose={onClose}
        onDismissRequest={requestClose}
        testId="rename-list-dialog"
      >
        <div style={renameListDialogContentStyle}>
          <Text variant="subheading" textId="lists.rename.heading" id="rename-list-heading" />
          <ListTitleForm
            copy={RENAME_LIST_FORM_COPY}
            initialTitle={initialTitle}
            status={status}
            errorTextId={errorTextId}
            mentionables={mentionables}
            onSubmit={(title) => void submit(title)}
            onCancel={close}
            onDirtyChange={setDirty}
          />
        </div>
      </Dialog>
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
