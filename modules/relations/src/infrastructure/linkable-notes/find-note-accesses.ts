// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { resolveNoteAccess } from "../../domain/resolve-note-access.js";
import { isNoteLive } from "../../domain/is-note-live.js";
import { isNoteOwnedBy } from "../../domain/is-note-owned-by.js";
import type { ActingContext, NoteAccessRecord } from "../../types.js";
import { findActiveNoteShares } from "../linkable-note-shares/find-active-note-shares.js";
import { loadNoteFolderChains } from "../linkable-note-folders/load-note-folder-chains.js";
import { findLinkableNoteRows } from "./find-linkable-note-rows.js";

export const findNoteAccesses = async (
  tx: ModuleTransaction,
  noteIds: readonly string[],
  acting: ActingContext,
): Promise<NoteAccessRecord[]> => {
  if (noteIds.length === 0) {
    return [];
  }
  const notes = await findLinkableNoteRows(tx, noteIds);
  const shares = await findActiveNoteShares(tx, noteIds, acting.userId);
  const folderChains = await loadNoteFolderChains(
    tx,
    notes.flatMap((note) => (note.folderId === null ? [] : [note.folderId])),
  );
  return notes.flatMap((note): NoteAccessRecord[] => {
    const share = shares.find((row) => row.noteId === note.noteId);
    const access = resolveNoteAccess(isNoteOwnedBy(note, acting), share?.accessType ?? null);
    return access !== null && isNoteLive(note, folderChains)
      ? [{ noteId: note.noteId, title: note.title, access }]
      : [];
  });
};
