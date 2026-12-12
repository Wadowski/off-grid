// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { TodoFlagControl } from "../../../todo-flag-control/todo-flag-control.js";
import { toOwnerScope } from "../../../../../../notes/to-owner-scope.js";
import { useMediaQuery } from "../../../../../../media/use-media-query.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../../../constants.js";
import { noteEditorActionsStyle } from "./styles.js";
import type { NoteEditorActionsProps } from "./types.js";

export const NoteEditorActions = ({
  note,
  owner,
  folder,
  onFlush,
  onDone,
}: NoteEditorActionsProps) => {
  const narrow = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  return (
    <div style={noteEditorActionsStyle}>
      <TodoFlagControl
        noteId={note.id}
        familyId={toOwnerScope(owner).familyId}
        todo={note.todo}
        todoDueOn={note.todoDueOn}
        disabled={false}
        placement={narrow ? "sheet" : "center"}
        openRequest={0}
        dialogOnly={false}
        onChanged={onDone}
      />
      <NoteItemActions
        note={note}
        owner={owner}
        folder={folder}
        isOpen
        includeTodo
        includeSetTime
        triggerTestId="note-editor-actions-trigger"
        onFlush={onFlush}
        onDone={onDone}
      />
    </div>
  );
};
