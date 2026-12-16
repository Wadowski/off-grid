// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createNoteInFolder } from "./create-note-in-folder.js";
import { toNotesPath } from "./to-notes-path.js";
import type { ComposeStatus, NoteNavigationState, NoteOwner } from "./types.js";

export const useComposeNote = (owner: NoteOwner, folder: string) => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<ComposeStatus>("idle");

  const compose = useCallback(async () => {
    setStatus("saving");
    try {
      const noteId = await createNoteInFolder(owner, folder);
      setStatus("idle");
      const navigationState = { openInEditMode: true } satisfies NoteNavigationState;
      navigate(toNotesPath({ owner, folder, noteId }), { state: navigationState });
    } catch {
      setStatus("failed");
    }
  }, [owner, folder, navigate]);

  return { status, compose };
};
