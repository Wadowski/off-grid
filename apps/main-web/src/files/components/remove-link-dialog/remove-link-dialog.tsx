// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ConfirmDialog } from "../confirm-dialog/confirm-dialog.js";
import type { RemoveLinkDialogProps } from "./types.js";

export const RemoveLinkDialog = ({
  title,
  narrow,
  pending,
  errorTextId,
  onCancel,
  onConfirm,
}: RemoveLinkDialogProps) => (
  <ConfirmDialog
    testIdPrefix="remove-link"
    titleTextId="entityLinks.remove.title"
    bodyTextId="entityLinks.remove.body"
    bodyValues={{ title }}
    noteTextId={null}
    cancelTextId="entityLinks.remove.cancel"
    confirmTextId="entityLinks.remove.confirm"
    narrow={narrow}
    pending={pending}
    errorTextId={errorTextId}
    onCancel={onCancel}
    onConfirm={onConfirm}
  />
);
