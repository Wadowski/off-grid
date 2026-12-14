// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { useDebouncedValue } from "../../../../files/use-debounced-value.js";
import { NOTES_LIST_FILTER_DEBOUNCE_MS, PERSONAL_OWNER } from "../../../../notes/constants.js";
import { readNotesListSortPreference } from "../../../../notes/read-notes-list-sort-preference.js";
import { toNoteListQuery } from "../../../../notes/to-note-list-query.js";
import { toNoteCardLabel } from "../../../../notes/to-note-card-label.js";
import { toNotesPath } from "../../../../notes/to-notes-path.js";
import { useNotesChanged } from "../../../../notes/use-notes-changed.js";
import { useComposeNote } from "../../../../notes/use-compose-note.js";
import { useNotesList } from "../../../../notes/use-notes-list.js";
import { writeNotesListSortPreference } from "../../../../notes/write-notes-list-sort-preference.js";
import type {
  NotesOutletContext,
  NotesListSortValue,
  NoteListItem,
} from "../../../../notes/types.js";
import { NewNoteButton } from "./components/new-note-button/new-note-button.js";
import { NoteCard } from "./components/note-card/note-card.js";
import { NotesListEmpty } from "./components/notes-list-empty/notes-list-empty.js";
import { NotesListEnd } from "./components/notes-list-end/notes-list-end.js";
import { NotesListError } from "./components/notes-list-error/notes-list-error.js";
import { NotesListHeader } from "./components/notes-list-header/notes-list-header.js";
import { NotesListSkeleton } from "./components/notes-list-skeleton/notes-list-skeleton.js";
import { notesListCardsStyle, notesPaneStyle } from "./styles.js";
import type { NotesListPaneProps } from "./types.js";

export const NotesListPane = ({ selection }: NotesListPaneProps) => {
  const { t } = useTranslation();
  const { rail, families } = useOutletContext<NotesOutletContext>();
  const [filterInput, setFilterInput] = useState("");
  const filterText = useDebouncedValue(filterInput, NOTES_LIST_FILTER_DEBOUNCE_MS);
  const [sort, setSort] = useState<NotesListSortValue>(readNotesListSortPreference);
  const isFiltering = filterInput.trim().length > 0;
  const request = useMemo(
    () => toNoteListQuery(selection, filterText, sort),
    [selection, filterText, sort],
  );
  const list = useNotesList(request);
  const compose = useComposeNote(selection.owner, selection.folder);

  useNotesChanged(() => {
    void list.refreshQuietly();
    void rail.refreshOwner(selection.owner);
  });

  const changeSort = (value: NotesListSortValue) => {
    setSort(value);
    writeNotesListSortPreference(value);
  };

  const labelFor = (item: NoteListItem): string | null =>
    toNoteCardLabel(
      item,
      rail.owners[item.ownerFamilyId ?? PERSONAL_OWNER]?.folders ?? [],
      families,
    );

  const renderBody = () => {
    if (list.status === "loading") {
      return <NotesListSkeleton />;
    }
    if (list.status === "failed") {
      return <NotesListError onRetry={() => void list.refresh()} />;
    }
    if (list.items.length === 0) {
      return (
        <NotesListEmpty
          variant={isFiltering ? "noMatch" : "collection"}
          onClearFilter={() => setFilterInput("")}
        />
      );
    }
    return (
      <>
        <ul style={notesListCardsStyle}>
          {list.items.map((item) => (
            <NoteCard
              key={item.id}
              item={item}
              label={labelFor(item)}
              to={toNotesPath({
                owner: selection.owner,
                folder: selection.folder,
                noteId: item.id,
                tags: selection.tags,
              })}
              owner={selection.owner}
              folder={selection.folder}
              selected={item.id === selection.noteId}
            />
          ))}
        </ul>
        <NotesListEnd
          hasMore={list.hasMore}
          isLoadingMore={list.isLoadingMore}
          loadMoreFailed={list.loadMoreFailed}
          onLoadMore={() => void list.loadMore()}
        />
      </>
    );
  };

  return (
    <div
      role="region"
      style={notesPaneStyle}
      aria-label={t("notes.list.label")}
      data-testid="notes-list-pane"
    >
      <NewNoteButton
        composing={compose.status === "saving"}
        onCompose={() => void compose.compose()}
      />
      <NotesListHeader
        filterValue={filterInput}
        onFilterChange={setFilterInput}
        sort={sort}
        onSortChange={changeSort}
        sortDisabled={isFiltering}
        count={list.status === "ready" ? list.total : null}
        countKind={isFiltering ? "results" : "items"}
      />
      {renderBody()}
    </div>
  );
};
