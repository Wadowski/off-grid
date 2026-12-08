// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useParams } from "react-router-dom";
import { NoteEditorPane } from "./components/note-editor-pane/note-editor-pane.js";
import { NotesListPane } from "./components/notes-list-pane/notes-list-pane.js";

export const NotesPage = () => {
  const { noteId } = useParams();
  return (
    <>
      <NotesListPane />
      <NoteEditorPane noteId={noteId ?? null} />
    </>
  );
};
