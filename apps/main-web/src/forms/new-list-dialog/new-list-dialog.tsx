// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { useCreateList } from "../../lists/create/use-create-list.js";
import type { NewListInput } from "../../lists/create/types.js";
import { DiscardChangesDialog } from "../discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../discard-changes-dialog/use-discard-guard.js";
import { ListForm } from "../list-form/list-form.js";
import { newListDialogContentStyle, newListDialogStyle } from "./styles.js";
import type { NewListDialogProps } from "./types.js";

export const NewListDialog = ({
  families,
  defaults,
  narrow,
  onCreated,
  onClose,
}: NewListDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [dirty, setDirty] = useState(false);
  const { status, create } = useCreateList();
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty,
    close: () => dialogRef.current?.close(),
  });

  const submit = async (input: NewListInput) => {
    const list = await create(input);
    if (list !== null) {
      dialogRef.current?.close();
      onCreated(list);
    }
  };

  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        labelledBy="new-list-heading"
        placement={narrow ? "sheet" : "center"}
        style={newListDialogStyle(narrow)}
        onClose={onClose}
        onDismissRequest={requestClose}
        testId="new-list-dialog"
      >
        <div style={newListDialogContentStyle}>
          <Text variant="subheading" textId="lists.create.heading" id="new-list-heading" />
          <ListForm
            families={families}
            defaults={defaults}
            status={status}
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
