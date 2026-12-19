// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MobileListHeader, Text } from "@offgrid/ui";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import {
  NOTES_ROUTE_ROOT,
  PERSONAL_OWNER,
  SMART_VIEW_ALL,
  TODO_OWNER,
} from "../../../../notes/constants.js";
import { toNoteCardLabel } from "../../../../notes/to-note-card-label.js";
import { toNotesPath } from "../../../../notes/to-notes-path.js";
import { useNotesChanged } from "../../../../notes/use-notes-changed.js";
import { useSetNoteTodo } from "../../../../notes/use-set-note-todo.js";
import { useTodoNotes } from "../../../../notes/use-todo-notes.js";
import type { NoteListItem, NotesOutletContext } from "../../../../notes/types.js";
import {
  mobileFolderListHeaderLabels,
  mobileFolderListHeaderTestIds,
} from "../mobile-folder-list/constants.js";
import { renderMobileListLink } from "../../render-mobile-list-link.js";
import { NotesListEnd } from "../notes-list-pane/components/notes-list-end/notes-list-end.js";
import { NotesListEmpty } from "../notes-list-pane/components/notes-list-empty/notes-list-empty.js";
import { NotesListSkeleton } from "../notes-list-pane/components/notes-list-skeleton/notes-list-skeleton.js";
import { TodoNoteCard } from "./components/todo-note-card/todo-note-card.js";
import {
  todoNotesListCardsStyle,
  todoNotesListErrorStyle,
  todoNotesListHeaderStyle,
  todoNotesListStyle,
} from "./styles.js";
import type { TodoNotesListProps } from "./types.js";

export const TodoNotesList = ({ phone }: TodoNotesListProps) => {
  const { t } = useTranslation();
  const { rail, families } = useOutletContext<NotesOutletContext>();
  const owners = useMemo(
    () => [PERSONAL_OWNER, ...families.map((family) => family.id)],
    [families],
  );
  const todo = useTodoNotes(owners);
  const todoFlag = useSetNoteTodo();

  useNotesChanged(() => {
    for (const owner of owners) {
      void rail.refreshOwner(owner);
    }
  });

  const labelFor = (item: NoteListItem): string | null =>
    toNoteCardLabel(
      item,
      rail.owners[item.ownerFamilyId ?? PERSONAL_OWNER]?.folders ?? [],
      families,
    );

  const renderHeader = () =>
    phone ? (
      <MobileListHeader
        labels={mobileFolderListHeaderLabels}
        testIds={mobileFolderListHeaderTestIds}
        backTo={NOTES_ROUTE_ROOT}
        renderLink={renderMobileListLink}
        title={<Text variant="heading" textId="notes.todo.heading" />}
        subtitle={
          todo.status === "ready" ? (
            <Text variant="caption" textId="notes.todo.count" values={{ count: todo.total }} />
          ) : null
        }
      />
    ) : (
      <header style={todoNotesListHeaderStyle}>
        <Text variant="heading" textId="notes.todo.heading" />
        {todo.status === "ready" ? (
          <Text variant="caption" textId="notes.todo.count" values={{ count: todo.total }} />
        ) : null}
      </header>
    );

  const renderBody = () => {
    if (todo.status === "loading") {
      return <NotesListSkeleton />;
    }
    if (todo.status === "failed") {
      return (
        <div style={todoNotesListErrorStyle} data-testid="todo-notes-error">
          <Text variant="error" role="alert" textId="notes.todo.loadFailed" />
          <Button type="button" variant="secondary" onClick={() => void todo.refresh()}>
            <Text variant="action" textId="notes.list.retry" />
          </Button>
        </div>
      );
    }
    if (todo.items.length === 0) {
      return <NotesListEmpty variant="todo" />;
    }
    return (
      <>
        <ul style={todoNotesListCardsStyle}>
          {todo.items.map((item) => (
            <TodoNoteCard
              key={item.id}
              item={item}
              label={labelFor(item)}
              to={toNotesPath({ owner: TODO_OWNER, folder: SMART_VIEW_ALL, noteId: item.id })}
              phone={phone}
              onMarkDone={() => void todoFlag.clear(item.id, item.ownerFamilyId ?? undefined)}
            />
          ))}
        </ul>
        <NotesListEnd
          hasMore={todo.hasMore}
          isLoadingMore={todo.isLoadingMore}
          loadMoreFailed={todo.loadMoreFailed}
          onLoadMore={() => void todo.loadMore()}
        />
      </>
    );
  };

  return (
    <section
      style={todoNotesListStyle}
      aria-label={t("notes.todo.heading")}
      data-testid="todo-notes-list"
    >
      {renderHeader()}
      {renderBody()}
    </section>
  );
};
