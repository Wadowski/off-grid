// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ConfirmDialog } from "../../../../files/components/confirm-dialog/confirm-dialog.js";
import type { PurgeNoteDialogProps } from "./types.js";

export const PurgeNoteDialog = ({ narrow, pending, onCancel, onConfirm }: PurgeNoteDialogProps) => (
  <ConfirmDialog
    testIdPrefix="purge-note"
    titleTextId="notes.purge.confirmTitle"
    bodyTextId="notes.purge.confirmBody"
    bodyValues={{}}
    noteTextId={null}
    cancelTextId="notes.delete.cancel"
    confirmTextId="notes.purge.confirm"
    narrow={narrow}
    pending={pending}
    errorTextId={null}
    onCancel={onCancel}
    onConfirm={onConfirm}
  />
);
