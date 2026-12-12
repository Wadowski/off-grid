// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { PERSONAL_OWNER, SMART_VIEW_ALL } from "../../../../notes/constants.js";
import { toNoteMenuActions } from "../../../../notes/to-note-menu-actions.js";
import { toNotesPath } from "../../../../notes/to-notes-path.js";
import { toOwnerScope } from "../../../../notes/to-owner-scope.js";
import { trashNote } from "../../../../notes/trash-note.js";
import { toMoveTargets } from "../../../../notes/to-move-targets.js";
import { useNoteAction } from "../../../../notes/use-note-action.js";
import { useNoteMenuHandlers } from "../../../../notes/use-note-menu-handlers.js";
import type { NoteMenuHandlers, NotesOutletContext } from "../../../../notes/types.js";
import { DeleteNoteDialog } from "../delete-note-dialog/delete-note-dialog.js";
import { NoteActionsMenu } from "../note-actions-menu/note-actions-menu.js";
import { NoteMoveDialog } from "../note-move-dialog/note-move-dialog.js";
import type { MoveSelection } from "../note-move-dialog/types.js";
import { NoteSetTimeDialog } from "../note-set-time-dialog/note-set-time-dialog.js";
import { TodoFlagControl } from "../todo-flag-control/todo-flag-control.js";
import type { NoteItemActionsProps } from "./types.js";

const noop = (): void => undefined;

export const NoteItemActions = ({
  note,
  owner,
  folder,
  isOpen,
  includeTodo,
  includeSetTime = false,
  triggerTestId,
  onFlush = noop,
  onDone = noop,
}: NoteItemActionsProps) => {
  const navigate = useNavigate();
  const { rail, families } = useOutletContext<NotesOutletContext>();
  const narrow = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const trash = useNoteAction();
  const [moveOpen, setMoveOpen] = useState(false);
  const [trashOpen, setTrashOpen] = useState(false);
  const [todoRequest, setTodoRequest] = useState(0);
  const [setTimeOpen, setSetTimeOpen] = useState(false);
  const familyId = toOwnerScope(owner).familyId;
  const stateHandlers = useNoteMenuHandlers({
    noteId: note.id,
    owner,
    pinned: note.pinned,
    archived: note.archived,
    onDone,
  });
  const actionIds = toNoteMenuActions({
    note,
    owner,
    readOnly: note.access === "view",
    includeTodo,
    includeSetTime,
  });
  const handlers: NoteMenuHandlers = {
    ...stateHandlers,
    move: () => {
      onFlush();
      setMoveOpen(true);
    },
    trash: () => {
      onFlush();
      setTrashOpen(true);
    },
    ...(includeTodo ? { todo: () => setTodoRequest((request) => request + 1) } : {}),
    ...(includeSetTime
      ? {
          "set-time": () => {
            onFlush();
            setSetTimeOpen(true);
          },
        }
      : {}),
  };
  const moveSections = toMoveTargets(
    { owner, folderId: note.folderId },
    rail.owners[PERSONAL_OWNER]?.folders ?? [],
    families.map((family) => ({ family, folders: rail.owners[family.id]?.folders ?? [] })),
  );

  const moved = (target: MoveSelection, noteId: string) => {
    setMoveOpen(false);
    onDone();
    if (isOpen) {
      navigate(
        toNotesPath({ owner: target.owner, folder: target.folderId ?? SMART_VIEW_ALL, noteId }),
      );
    }
  };

  const confirmTrash = async () => {
    const result = await trash.run({
      action: () => trashNote(note.id, familyId),
      successTextId: "notes.actions.trashed",
    });
    if (result === null) {
      return;
    }
    setTrashOpen(false);
    onDone();
    if (isOpen) {
      navigate(toNotesPath({ owner, folder }));
    }
  };

  return (
    <>
      <NoteActionsMenu
        actionIds={actionIds}
        handlers={handlers}
        triggerTestId={triggerTestId}
        narrow={narrow}
      />
      {includeTodo ? (
        <TodoFlagControl
          noteId={note.id}
          familyId={familyId}
          todo={note.todo}
          todoDueOn={note.todoDueOn}
          disabled={false}
          placement={narrow ? "sheet" : "center"}
          openRequest={todoRequest}
          dialogOnly
          onChanged={onDone}
        />
      ) : null}
      {setTimeOpen ? (
        <NoteSetTimeDialog
          noteId={note.id}
          noteTitle={note.title}
          owner={owner}
          onClose={() => setSetTimeOpen(false)}
          onDone={onDone}
        />
      ) : null}
      {moveOpen ? (
        <NoteMoveDialog
          noteId={note.id}
          title={note.title}
          source={{ owner, folderId: note.folderId }}
          sections={moveSections}
          narrow={narrow}
          onCancel={() => setMoveOpen(false)}
          onMoved={moved}
        />
      ) : null}
      {trashOpen ? (
        <DeleteNoteDialog
          narrow={narrow}
          pending={trash.status === "saving"}
          onCancel={() => setTrashOpen(false)}
          onConfirm={() => void confirmTrash()}
        />
      ) : null}
    </>
  );
};
