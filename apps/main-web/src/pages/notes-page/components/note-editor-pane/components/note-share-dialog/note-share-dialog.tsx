// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ShareDialog, type ShareDialogLabels } from "@offgrid/ui";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { DiscardChangesDialog } from "../../../../../../forms/discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../../../../../../forms/discard-changes-dialog/use-discard-guard.js";
import { useIsNarrow } from "../../../../../../media/use-is-narrow.js";
import { useShareTargets } from "../../../../../../notes/shares/use-share-targets.js";
import { NOTE_SHARE_DIALOG_TEXT_LABELS } from "./constants.js";
import type { NoteShareDialogProps } from "./types.js";

export const NoteShareDialog = ({
  isFamily,
  ownerLabel,
  familyId,
  sharing,
  onClose,
}: NoteShareDialogProps) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const narrow = useIsNarrow();
  const labels: ShareDialogLabels = {
    ...NOTE_SHARE_DIALOG_TEXT_LABELS,
    removeRowLabel: (name) => t("notes.share.remove", { name }),
  };
  const sharedUserIds = sharing.shares.map((share) => share.sharedWithUserId);
  const search = useShareTargets(familyId, sharedUserIds);
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty: search.query !== "",
    close: () => dialogRef.current?.close(),
  });
  return (
    <>
      <ShareDialog
        labels={labels}
        testId="note-share-dialog"
        narrow={narrow}
        dialogRef={dialogRef}
        isFamily={isFamily}
        ownerLabel={ownerLabel}
        search={search}
        sharing={sharing}
        onClose={onClose}
        onDismissRequest={requestClose}
        onCloseButtonClick={() => dialogRef.current?.close()}
      />
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
