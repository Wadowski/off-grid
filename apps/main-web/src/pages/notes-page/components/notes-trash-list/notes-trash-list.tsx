// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useState } from "react";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { purgeNote } from "../../../../notes/purge-note.js";
import { restoreNote } from "../../../../notes/restore-note.js";
import { toOwnerScope } from "../../../../notes/to-owner-scope.js";
import type { NoteListItem } from "../../../../notes/types.js";
import { useNoteAction } from "../../../../notes/use-note-action.js";
import { useTrashNotes } from "../../../../notes/use-trash-notes.js";
import { PurgeNoteDialog } from "../purge-note-dialog/purge-note-dialog.js";
import { NotesListEnd } from "../notes-list-pane/components/notes-list-end/notes-list-end.js";
import { NotesListEmpty } from "../notes-list-pane/components/notes-list-empty/notes-list-empty.js";
import { NotesListError } from "../notes-list-pane/components/notes-list-error/notes-list-error.js";
import { NotesListSkeleton } from "../notes-list-pane/components/notes-list-skeleton/notes-list-skeleton.js";
import { TrashNoteRow } from "./components/trash-note-row/trash-note-row.js";
import { notesTrashListStyle } from "./styles.js";
import type { NotesTrashListProps } from "./types.js";

export const NotesTrashList = ({ owner }: NotesTrashListProps) => {
  const trash = useTrashNotes(owner);
  const action = useNoteAction();
  const narrow = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const [purgeTarget, setPurgeTarget] = useState<NoteListItem | null>(null);
  const familyId = toOwnerScope(owner).familyId;

  const restore = (note: NoteListItem) =>
    void action.run({
      action: () => restoreNote(note.id, familyId),
      successTextId: "notes.actions.restored",
    });

  const confirmPurge = async () => {
    if (purgeTarget === null) {
      return;
    }
    const result = await action.run({
      action: () => purgeNote(purgeTarget.id, familyId),
      successTextId: "notes.actions.purged",
    });
    if (result !== null) {
      setPurgeTarget(null);
    }
  };

  const renderBody = () => {
    if (trash.status === "loading") {
      return <NotesListSkeleton />;
    }
    if (trash.status === "failed") {
      return <NotesListError onRetry={() => void trash.refresh()} />;
    }
    if (trash.items.length === 0) {
      return <NotesListEmpty variant="collection" />;
    }
    return (
      <>
        <ul style={notesTrashListStyle}>
          {trash.items.map((note) => (
            <TrashNoteRow
              key={note.id}
              note={note}
              busy={action.status === "saving"}
              onRestore={() => restore(note)}
              onPurge={() => setPurgeTarget(note)}
            />
          ))}
        </ul>
        <NotesListEnd
          hasMore={trash.hasMore}
          isLoadingMore={trash.isLoadingMore}
          loadMoreFailed={false}
          onLoadMore={() => void trash.loadMore()}
        />
      </>
    );
  };

  return (
    <>
      <Text variant="subheading" textId="notes.rail.trash" />
      {renderBody()}
      {purgeTarget === null ? null : (
        <PurgeNoteDialog
          narrow={narrow}
          pending={action.status === "saving"}
          onCancel={() => setPurgeTarget(null)}
          onConfirm={() => void confirmPurge()}
        />
      )}
    </>
  );
};
