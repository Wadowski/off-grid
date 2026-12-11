// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, Text } from "@offgrid/ui";
import { useState } from "react";
import { useNoteAction } from "../../../../notes/use-note-action.js";
import { moveNote } from "../../../../notes/move-note.js";
import { toMoveConfirmKind } from "../../../../notes/to-move-confirm-kind.js";
import { toOwnerScope } from "../../../../notes/to-owner-scope.js";
import type { NoteOwner } from "../../../../notes/types.js";
import { MoveTargetGroup } from "./components/move-target-group/move-target-group.js";
import {
  moveDialogFooterStyle,
  moveDialogNoticeStyle,
  moveDialogShellStyle,
  moveDialogStyle,
} from "./styles.js";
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

  const selectIn = (owner: NoteOwner) => (folderId: string | null) =>
    setSelection({ owner, folderId });

  return (
    <Dialog
      labelledBy="note-move-heading"
      onClose={onCancel}
      placement="sheet"
      style={moveDialogStyle(narrow)}
      testId="note-move-dialog"
      dismissOnBackdropClick={action.status !== "saving"}
    >
      <div style={moveDialogShellStyle}>
        <div id="note-move-heading">
          <Text variant="subheading" textId="notes.move.title" values={{ title }} />
        </div>
        <Text variant="caption" textId="notes.move.hint" />
        {sections.map((section) => (
          <MoveTargetGroup
            key={section.owner}
            section={section}
            selectedFolderId={selection?.owner === section.owner ? selection.folderId : undefined}
            onSelect={selectIn(section.owner)}
          />
        ))}
        {isCrossOwner ? (
          <div style={moveDialogNoticeStyle}>
            <Text variant="caption" textId="notes.move.crossOwnerNotice" />
          </div>
        ) : null}
        <div style={moveDialogFooterStyle}>
          <Button variant="ghost" onClick={onCancel} data-testid="note-move-cancel">
            <Text variant="action" textId="notes.move.cancel" />
          </Button>
          <Button
            variant="primary"
            disabled={!canSubmit}
            onClick={() => void submit()}
            data-testid="note-move-submit"
          >
            <Text variant="action" textId="notes.move.submit" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
