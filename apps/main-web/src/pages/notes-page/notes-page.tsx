// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useLocation, useParams } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { toNotesSelection } from "../../notes/to-notes-selection.js";
import { MobileFolderList } from "./components/mobile-folder-list/mobile-folder-list.js";
import { NoteEditorPane } from "./components/note-editor-pane/note-editor-pane.js";
import { NotesListPane } from "./components/notes-list-pane/notes-list-pane.js";

export const NotesPage = () => {
  const params = useParams();
  const location = useLocation();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const selection = toNotesSelection(params, location.search);

  if (phone) {
    return selection.noteId === null ? (
      <MobileFolderList key={`${selection.owner}/${selection.folder}`} selection={selection} />
    ) : (
      <NoteEditorPane noteId={selection.noteId} />
    );
  }

  return (
    <>
      <NotesListPane selection={selection} />
      <NoteEditorPane noteId={selection.noteId} />
    </>
  );
};
