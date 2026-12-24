// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ShareDialog, type ShareDialogLabels } from "@offgrid/ui";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { DiscardChangesDialog } from "../../../../forms/discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../../../../forms/discard-changes-dialog/use-discard-guard.js";
import { useListShareTargets } from "../../../../list-shares/use-list-share-targets.js";
import { useListShares } from "../../../../list-shares/use-list-shares.js";
import { notifyListsChanged } from "../../../../lists/notify-lists-changed.js";
import { useIsNarrow } from "../../../../media/use-is-narrow.js";
import { LIST_SHARE_DIALOG_TEXT_LABELS } from "./constants.js";
import type { ListShareDialogProps } from "./types.js";

export const ListShareDialog = ({
  listId,
  familyId,
  ownerLabel,
  onClose,
}: ListShareDialogProps) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const narrow = useIsNarrow();
  const close = () => dialogRef.current?.close();
  const sharing = useListShares(listId, familyId, close);
  const sharedUserIds = sharing.shares.map((share) => share.sharedWithUserId);
  const search = useListShareTargets(familyId, sharedUserIds);
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty: search.query !== "",
    close,
  });
  const labels: ShareDialogLabels = {
    ...LIST_SHARE_DIALOG_TEXT_LABELS,
    removeRowLabel: (name) => t("lists.share.remove", { name }),
  };

  return (
    <>
      <ShareDialog
        labels={labels}
        testId="list-share-dialog"
        narrow={narrow}
        dialogRef={dialogRef}
        isFamily={familyId !== undefined}
        ownerLabel={ownerLabel}
        search={search}
        sharing={sharing}
        onClose={() => {
          notifyListsChanged();
          onClose();
        }}
        onDismissRequest={requestClose}
        onCloseButtonClick={close}
      />
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
