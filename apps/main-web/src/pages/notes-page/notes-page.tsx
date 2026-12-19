// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MobileListHeader, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { useLocation, useParams } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import {
  NOTES_ROUTE_ROOT,
  SHARED_OWNER,
  SMART_VIEW_TRASH,
  TODO_OWNER,
} from "../../notes/constants.js";
import { toNotesSelection } from "../../notes/to-notes-selection.js";
import {
  mobileFolderListHeaderLabels,
  mobileFolderListHeaderTestIds,
} from "./components/mobile-folder-list/constants.js";
import { renderMobileListLink } from "./render-mobile-list-link.js";
import { MobileFolderList } from "./components/mobile-folder-list/mobile-folder-list.js";
import { NotesTrashList } from "./components/notes-trash-list/notes-trash-list.js";
import { SharedNotesList } from "./components/shared-notes-list/shared-notes-list.js";
import { TodoNotesList } from "./components/todo-notes-list/todo-notes-list.js";
import { NoteEditorPane } from "./components/note-editor-pane/note-editor-pane.js";
import { NotesListPane } from "./components/notes-list-pane/notes-list-pane.js";
import { notesPaneStyle } from "./styles.js";

export const NotesPage = () => {
  const { t } = useTranslation();
  const params = useParams();
  const location = useLocation();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const selection = toNotesSelection(params, location.search);

  if (phone) {
    if (selection.noteId !== null) {
      return <NoteEditorPane selection={selection} phone />;
    }
    if (selection.owner === SHARED_OWNER) {
      return <SharedNotesList key={selection.folder} sharerId={selection.folder} />;
    }
    if (selection.owner === TODO_OWNER) {
      return <TodoNotesList phone />;
    }
    if (selection.folder === SMART_VIEW_TRASH) {
      return (
        <section style={notesPaneStyle} data-testid="notes-trash-screen">
          <MobileListHeader
            labels={mobileFolderListHeaderLabels}
            testIds={mobileFolderListHeaderTestIds}
            backTo={NOTES_ROUTE_ROOT}
            renderLink={renderMobileListLink}
            title={<Text variant="heading" textId="notes.rail.trash" />}
            subtitle={null}
          />
          <NotesTrashList owner={selection.owner} />
        </section>
      );
    }
    return (
      <MobileFolderList key={`${selection.owner}/${selection.folder}`} selection={selection} />
    );
  }

  const renderListPane = () => {
    if (selection.owner === SHARED_OWNER) {
      return (
        <div role="region" style={notesPaneStyle} aria-label={t("notes.list.label")}>
          <SharedNotesList key={selection.folder} sharerId={selection.folder} />
        </div>
      );
    }
    if (selection.owner === TODO_OWNER) {
      return (
        <div role="region" style={notesPaneStyle} aria-label={t("notes.todo.heading")}>
          <TodoNotesList phone={false} />
        </div>
      );
    }
    if (selection.folder === SMART_VIEW_TRASH) {
      return (
        <div
          role="region"
          style={notesPaneStyle}
          aria-label={t("notes.list.label")}
          data-testid="notes-trash-list"
        >
          <NotesTrashList owner={selection.owner} />
        </div>
      );
    }
    return <NotesListPane selection={selection} />;
  };
  const listPane = renderListPane();

  return (
    <>
      {listPane}
      <NoteEditorPane selection={selection} />
    </>
  );
};
