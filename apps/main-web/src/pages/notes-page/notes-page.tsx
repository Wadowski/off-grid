// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useLocation, useParams } from "react-router-dom";
import { toNotesSelection } from "../../notes/to-notes-selection.js";
import { NoteEditorPane } from "./components/note-editor-pane/note-editor-pane.js";
import { NotesListPane } from "./components/notes-list-pane/notes-list-pane.js";

export const NotesPage = () => {
  const params = useParams();
  const location = useLocation();
  const selection = toNotesSelection(params, location.search);
  return (
    <>
      <NotesListPane selection={selection} />
      <NoteEditorPane noteId={selection.noteId} />
    </>
  );
};
