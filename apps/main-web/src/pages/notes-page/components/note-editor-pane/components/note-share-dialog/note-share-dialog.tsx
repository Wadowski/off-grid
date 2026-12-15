// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, Dialog, MaterialIcon, Text } from "@offgrid/ui";
import { useRef } from "react";
import { DiscardChangesDialog } from "../../../../../../forms/discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../../../../../../forms/discard-changes-dialog/use-discard-guard.js";
import { useIsNarrow } from "../../../../../../media/use-is-narrow.js";
import { useShareTargets } from "../../../../../../notes/shares/use-share-targets.js";
import { ShareAddSection } from "./components/share-add-section/share-add-section.js";
import { ShareList } from "./components/share-list/share-list.js";
import { ShareOwnerLine } from "./components/share-owner-line/share-owner-line.js";
import {
  noteShareDialogErrorStyle,
  noteShareDialogHeaderStyle,
  noteShareDialogShellStyle,
  noteShareDialogStyle,
} from "./styles.js";
import type { NoteShareDialogProps } from "./types.js";

const HEADING_ID = "note-share-dialog-heading";

export const NoteShareDialog = ({
  isFamily,
  ownerLabel,
  familyId,
  sharing,
  onClose,
}: NoteShareDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const narrow = useIsNarrow();
  const sharedUserIds = sharing.shares.map((share) => share.sharedWithUserId);
  const search = useShareTargets(familyId, sharedUserIds);
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty: search.query !== "",
    close: () => dialogRef.current?.close(),
  });
  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        labelledBy={HEADING_ID}
        placement={narrow ? "sheet" : "center"}
        style={noteShareDialogStyle(narrow)}
        onClose={onClose}
        onDismissRequest={requestClose}
        testId="note-share-dialog"
      >
        <div style={noteShareDialogShellStyle}>
          <div style={noteShareDialogHeaderStyle}>
            <div id={HEADING_ID}>
              <Text variant="subheading" textId="notes.share.title" />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              ariaLabelTextId="notes.share.close"
              onClick={() => dialogRef.current?.close()}
            >
              <MaterialIcon name="close" size="20px" color={cssVar("color-muted")} />
            </Button>
          </div>
          <ShareOwnerLine isFamily={isFamily} ownerLabel={ownerLabel} />
          <ShareAddSection search={search} sharing={sharing} />
          <ShareList sharing={sharing} />
          {sharing.actionErrorTextId === null ? null : (
            <div role="alert" style={noteShareDialogErrorStyle}>
              <Text variant="error" textId={sharing.actionErrorTextId} />
            </div>
          )}
        </div>
      </Dialog>
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
