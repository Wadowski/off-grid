// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { toNotesSelection } from "../../notes/to-notes-selection.js";
import { NoteEditorPane } from "./components/note-editor-pane/note-editor-pane.js";
import { NotesListPane } from "./components/notes-list-pane/notes-list-pane.js";

export const NotesPage = () => {
  const { owner, folder, noteId } = useParams();
  const { search } = useLocation();
  const selection = useMemo(
    () => toNotesSelection({ owner, folder, noteId }, search),
    [owner, folder, noteId, search],
  );
  return (
    <>
      <NotesListPane selection={selection} />
      <NoteEditorPane noteId={selection.noteId} />
    </>
  );
};
