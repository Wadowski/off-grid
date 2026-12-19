// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MoveDialog } from "@offgrid/ui";
import { useState } from "react";
import { useNoteAction } from "../../../../notes/use-note-action.js";
import { moveNote } from "../../../../notes/move-note.js";
import { toMoveConfirmKind } from "../../../../notes/to-move-confirm-kind.js";
import { toOwnerScope } from "../../../../notes/to-owner-scope.js";
import type { NoteOwner } from "../../../../notes/types.js";
import { NOTE_MOVE_HEADING_ID, noteMoveDialogLabels, noteMoveDialogTestIds } from "./constants.js";
import { toMoveDialogSections } from "./to-move-dialog-sections.js";
import type { MoveSelection, NoteMoveDialogProps } from "./types.js";

export const NoteMoveDialog = ({
  noteId,
  title,
  source,
  sections,
  narrow,
  onCancel,
  onMoved,
}: NoteMoveDialogProps) => {
  const action = useNoteAction();
  const [selection, setSelection] = useState<MoveSelection | null>(null);
  const isCrossOwner =
    selection !== null && toMoveConfirmKind(source.owner, selection.owner) === "cross-owner";
  const isUnchanged =
    selection !== null &&
    selection.owner === source.owner &&
    selection.folderId === source.folderId;
  const canSubmit = selection !== null && !isUnchanged && action.status !== "saving";

  const submit = async () => {
    if (selection === null) {
      return;
    }
    const target = toOwnerScope(selection.owner);
    const result = await action.run({
      action: () =>
        moveNote(noteId, { scope: target.scope, folderId: selection.folderId }, target.familyId),
      successTextId: isCrossOwner ? "notes.actions.movedToOwner" : "notes.actions.moved",
    });
    if (result !== null) {
      onMoved(selection, result.note.id);
    }
  };

  const selectIn = (owner: NoteOwner, folderId: string | null) => setSelection({ owner, folderId });

  return (
    <MoveDialog
      labels={noteMoveDialogLabels}
      testIds={noteMoveDialogTestIds}
      headingId={NOTE_MOVE_HEADING_ID}
      titleValue={title}
      narrow={narrow}
      dismissOnBackdropClick={action.status !== "saving"}
      sections={toMoveDialogSections(sections)}
      selection={selection === null ? null : { key: selection.owner, folderId: selection.folderId }}
      showCrossOwnerNotice={isCrossOwner}
      canSubmit={canSubmit}
      onSelect={selectIn}
      onCancel={onCancel}
      onSubmit={() => void submit()}
    />
  );
};
