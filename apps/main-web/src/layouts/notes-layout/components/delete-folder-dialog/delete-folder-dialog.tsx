// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ConfirmDialog } from "../../../../files/components/confirm-dialog/confirm-dialog.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { trashNoteFolder } from "../../../../notes/trash-note-folder.js";
import { toOwnerScope } from "../../../../notes/to-owner-scope.js";
import { useNoteAction } from "../../../../notes/use-note-action.js";
import type { DeleteFolderDialogProps } from "./types.js";

export const DeleteFolderDialog = ({ folder, owner, onClose }: DeleteFolderDialogProps) => {
  const narrow = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const action = useNoteAction();
  const familyId = toOwnerScope(owner).familyId;

  const confirm = async () => {
    const result = await action.run({
      action: () => trashNoteFolder(folder.id, familyId),
      successTextId: "notes.folder.trashed",
    });
    if (result !== null) {
      onClose();
    }
  };

  return (
    <ConfirmDialog
      testIdPrefix="trash-folder"
      titleTextId="notes.folder.trashConfirmTitle"
      bodyTextId="notes.folder.trashConfirmBody"
      bodyValues={{}}
      noteTextId={null}
      cancelTextId="notes.delete.cancel"
      confirmTextId="notes.folder.trashConfirm"
      narrow={narrow}
      pending={action.status === "saving"}
      errorTextId={null}
      onCancel={onClose}
      onConfirm={() => void confirm()}
    />
  );
};
