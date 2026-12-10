// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { keepNoteAsCopy } from "./keep-note-as-copy.js";
import type { NoteCopyDeps } from "../types.js";

export const runKeepMineAsCopy = async (deps: NoteCopyDeps): Promise<string | null> => {
  const { store, owner, copyTitle, createNote, notifyChanged, reload } = deps;
  const current = store.data.current;
  if (current.note === null) {
    return null;
  }
  const copyId = await keepNoteAsCopy(
    createNote,
    owner,
    current.note.folderId,
    current.draft,
    copyTitle,
  );
  notifyChanged();
  reload();
  return copyId;
};
