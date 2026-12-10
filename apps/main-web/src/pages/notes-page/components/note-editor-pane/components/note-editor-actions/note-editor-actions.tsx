// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../../../constants.js";
import { useMediaQuery } from "../../../../../../media/use-media-query.js";
import { toOwnerScope } from "../../../../../../notes/to-owner-scope.js";
import { toNoteMenuActions } from "../../../../../../notes/to-note-menu-actions.js";
import type { NoteMenuHandlers } from "../../../../../../notes/types.js";
import { trashNote } from "../../../../../../notes/trash-note.js";
import { useNoteAction } from "../../../../../../notes/use-note-action.js";
import { useNoteMenuHandlers } from "../../../../../../notes/use-note-menu-handlers.js";
import { DeleteNoteDialog } from "../../../delete-note-dialog/delete-note-dialog.js";
import { NoteActionsMenu } from "../../../note-actions-menu/note-actions-menu.js";
import { TodoFlagControl } from "../../../todo-flag-control/todo-flag-control.js";
import { noteEditorActionsStyle } from "./styles.js";
import type { NoteEditorActionsProps } from "./types.js";

export const NoteEditorActions = ({
  note,
  owner,
  onFlush,
  onDone,
  onTrashed,
}: NoteEditorActionsProps) => {
  const narrow = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const trash = useNoteAction();
  const [trashOpen, setTrashOpen] = useState(false);
  const [todoRequest, setTodoRequest] = useState(0);
  const familyId = toOwnerScope(owner).familyId;
  const stateHandlers = useNoteMenuHandlers({
    noteId: note.id,
    owner,
    pinned: note.pinned,
    archived: note.archived,
    onDone,
  });
  const actionIds = toNoteMenuActions({ note, owner, readOnly: false, includeTodo: true });
  const handlers: NoteMenuHandlers = {
    ...stateHandlers,
    todo: () => setTodoRequest((request) => request + 1),
    trash: () => {
      onFlush();
      setTrashOpen(true);
    },
  };

  const confirmTrash = async () => {
    const result = await trash.run({
      action: () => trashNote(note.id, familyId),
      successTextId: "notes.actions.trashed",
    });
    if (result !== null) {
      setTrashOpen(false);
      onTrashed();
    }
  };

  return (
    <div style={noteEditorActionsStyle}>
      <TodoFlagControl
        noteId={note.id}
        familyId={familyId}
        todo={note.todo}
        todoDueOn={note.todoDueOn}
        disabled={false}
        placement={narrow ? "sheet" : "center"}
        openRequest={todoRequest}
        onChanged={onDone}
      />
      <NoteActionsMenu
        actionIds={actionIds}
        handlers={handlers}
        triggerTestId="note-editor-actions-trigger"
      />
      {trashOpen ? (
        <DeleteNoteDialog
          narrow={narrow}
          pending={trash.status === "saving"}
          onCancel={() => setTrashOpen(false)}
          onConfirm={() => void confirmTrash()}
        />
      ) : null}
    </div>
  );
};
