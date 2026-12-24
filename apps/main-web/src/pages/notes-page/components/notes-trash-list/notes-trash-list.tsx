// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TrashListBody } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { purgeNote } from "../../../../notes/purge-note.js";
import { restoreNote } from "../../../../notes/restore-note.js";
import { toOwnerScope } from "../../../../notes/to-owner-scope.js";
import { toShortDate } from "../../../../notes/to-short-date.js";
import type { NoteListItem } from "../../../../notes/types.js";
import { useNoteAction } from "../../../../notes/use-note-action.js";
import { useTrashNotes } from "../../../../notes/use-trash-notes.js";
import { PurgeNoteDialog } from "../purge-note-dialog/purge-note-dialog.js";
import { NotesListEnd } from "../notes-list-pane/components/notes-list-end/notes-list-end.js";
import { NotesListEmpty } from "../notes-list-pane/components/notes-list-empty/notes-list-empty.js";
import { NotesListError } from "../notes-list-pane/components/notes-list-error/notes-list-error.js";
import { NotesListSkeleton } from "../notes-list-pane/components/notes-list-skeleton/notes-list-skeleton.js";
import { notesTrashListRowLabels, notesTrashListRowTestIds } from "./constants.js";
import type { NotesTrashListProps } from "./types.js";

export const NotesTrashList = ({ owner }: NotesTrashListProps) => {
  const { i18n } = useTranslation();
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

  const findTrashNote = (id: string) => trash.items.find((note) => note.id === id);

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
        <TrashListBody
          labels={notesTrashListRowLabels}
          testIds={notesTrashListRowTestIds}
          items={trash.items.map((note) => ({
            id: note.id,
            title: note.title,
            deletedLabel: toShortDate(note.deletedAt ?? note.updatedAt, i18n.language),
          }))}
          icon="description"
          busy={action.status === "saving"}
          onRestore={(id) => {
            const note = findTrashNote(id);
            if (note !== undefined) {
              restore(note);
            }
          }}
          onPurge={(id) => setPurgeTarget(findTrashNote(id) ?? null)}
        />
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
