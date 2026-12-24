// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { DiscardChangesDialog } from "../../../../forms/discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../../../../forms/discard-changes-dialog/use-discard-guard.js";
import { ListSpaceField } from "../../../../forms/list-form/components/list-space-field/list-space-field.js";
import { ListTypeField } from "../../../../forms/list-form/components/list-type-field/list-type-field.js";
import { NEW_LIST_FORM_COPY } from "../../../../forms/list-form/constants.js";
import { ListTitleForm } from "../../../../forms/list-form/list-title-form.js";
import { useNewListMentionables } from "../../../../lists/mentions/use-new-list-mentionables.js";
import { useCreateList } from "../../../../lists/use-create-list.js";
import {
  newFolderDialogContentStyle as createListDialogContentStyle,
  newFolderDialogStyle as createListDialogStyle,
} from "../../../../forms/new-folder-dialog/styles.js";
import type { CreateListDialogProps } from "./types.js";

export const CreateListDialog = ({
  defaults,
  families,
  onCreated,
  onClose,
}: CreateListDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [listType, setListType] = useState(defaults.listType);
  const [familyId, setFamilyId] = useState(defaults.familyId);
  const [dirty, setDirty] = useState(false);
  const { status, errorTextId, create } = useCreateList();
  const mentionables = useNewListMentionables(familyId);
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty,
    close: () => dialogRef.current?.close(),
  });

  const submit = async (title: string) => {
    const list = await create({ title, listType, familyId });
    if (list !== null) {
      onCreated(list);
    }
  };

  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        labelledBy="create-list-heading"
        style={createListDialogStyle}
        onClose={onClose}
        onDismissRequest={requestClose}
        testId="create-list-dialog"
      >
        <div style={createListDialogContentStyle}>
          <Text variant="subheading" textId="lists.create.heading" id="create-list-heading" />
          <ListTitleForm
            copy={NEW_LIST_FORM_COPY}
            status={status}
            errorTextId={errorTextId}
            mentionables={mentionables}
            onSubmit={(title) => void submit(title)}
            onCancel={() => dialogRef.current?.close()}
            onDirtyChange={setDirty}
            fields={
              <>
                <ListTypeField value={listType} onChange={setListType} />
                {families.length === 0 ? null : (
                  <ListSpaceField familyId={familyId} families={families} onChange={setFamilyId} />
                )}
              </>
            }
          />
        </div>
      </Dialog>
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
