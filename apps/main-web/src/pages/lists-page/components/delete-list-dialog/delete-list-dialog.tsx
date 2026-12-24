// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ConfirmDialog } from "../../../../files/components/confirm-dialog/confirm-dialog.js";
import type { DeleteListDialogProps } from "./types.js";

export const DeleteListDialog = ({
  narrow,
  pending,
  onCancel,
  onConfirm,
}: DeleteListDialogProps) => (
  <ConfirmDialog
    testIdPrefix="delete-list"
    titleTextId="lists.delete.confirmTitle"
    bodyTextId="lists.delete.confirmBody"
    bodyValues={{}}
    noteTextId={null}
    cancelTextId="lists.delete.cancel"
    confirmTextId="lists.delete.confirm"
    narrow={narrow}
    pending={pending}
    errorTextId={null}
    onCancel={onCancel}
    onConfirm={onConfirm}
  />
);
