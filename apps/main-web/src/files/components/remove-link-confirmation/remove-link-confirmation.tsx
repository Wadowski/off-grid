// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useIsNarrow } from "../../../media/use-is-narrow.js";
import { useRemoveLink } from "../../use-remove-link.js";
import { RemoveLinkDialog } from "../remove-link-dialog/remove-link-dialog.js";
import type { RemoveLinkConfirmationProps } from "./types.js";

export const RemoveLinkConfirmation = ({
  target,
  familyId,
  onCancel,
  onRemoved,
}: RemoveLinkConfirmationProps) => {
  const narrow = useIsNarrow();
  const removeLink = useRemoveLink(familyId);
  const pending = removeLink.status === "pending";

  const confirm = async () => {
    if (await removeLink.remove(target.id)) {
      onRemoved();
    }
  };

  const cancel = () => {
    if (!pending) {
      onCancel();
    }
  };

  return (
    <RemoveLinkDialog
      title={target.title}
      narrow={narrow}
      pending={pending}
      errorTextId={removeLink.errorTextId}
      onCancel={cancel}
      onConfirm={() => void confirm()}
    />
  );
};
