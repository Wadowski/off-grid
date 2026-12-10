// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { useLocation, useParams } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { useHidePhoneChrome } from "../../layouts/app-shell/phone-chrome/use-hide-phone-chrome.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { SHARED_OWNER, TODO_OWNER } from "../../notes/constants.js";
import { toNotesSelection } from "../../notes/to-notes-selection.js";
import { MobileFolderList } from "./components/mobile-folder-list/mobile-folder-list.js";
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
  const phoneEditor = phone && selection.noteId !== null && selection.owner !== SHARED_OWNER;
  useHidePhoneChrome(phoneEditor);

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
