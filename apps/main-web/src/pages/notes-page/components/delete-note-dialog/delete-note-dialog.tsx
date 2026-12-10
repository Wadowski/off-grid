// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ConfirmDialog } from "../../../../files/components/confirm-dialog/confirm-dialog.js";
import type { DeleteNoteDialogProps } from "./types.js";

export const DeleteNoteDialog = ({
  narrow,
  pending,
  onCancel,
  onConfirm,
}: DeleteNoteDialogProps) => (
  <ConfirmDialog
    testIdPrefix="delete-note"
    titleTextId="notes.delete.confirmTitle"
    bodyTextId="notes.delete.confirmBody"
    bodyValues={{}}
    noteTextId={null}
    cancelTextId="notes.delete.cancel"
    confirmTextId="notes.delete.confirm"
    narrow={narrow}
    pending={pending}
    errorTextId={null}
    onCancel={onCancel}
    onConfirm={onConfirm}
  />
);
