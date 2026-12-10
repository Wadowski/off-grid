// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleTransaction } from "@offgrid/db";
import { publishNoteFolderCreated } from "../../events/folders/publish-note-folder-created.js";
import { toDueOnDay } from "../../domain/notes/to-due-on-day.js";
import { insertFolderRow } from "../../infrastructure/folders/insert-folder-row.js";
import type { NoteFolderRow, NoteOwner, NoteRow, NotesActor } from "../../types.js";
import { copyNoteToOwner } from "../notes/copy-note-to-owner.js";

export const copyFolderSubtreeToOwner = async (
  tx: ModuleTransaction,
  actor: NotesActor,
  subtree: readonly NoteFolderRow[],
  notes: readonly NoteRow[],
  target: NoteOwner,
  targetParentId: string | null,
): Promise<Map<string, NoteFolderRow>> => {
  const [root] = subtree;
  const copiedFolders = new Map<string, NoteFolderRow>();
  for (const folder of subtree) {
    const copiedParent = folder.parentId === null ? undefined : copiedFolders.get(folder.parentId);
    const row = await insertFolderRow(tx, {
      folderId: randomUUID(),
      ...target,
      parentId: folder === root ? targetParentId : (copiedParent?.folderId ?? null),
      name: folder.name,
    });
    copiedFolders.set(folder.folderId, row);
    await publishNoteFolderCreated(tx, row);
  }
  for (const note of notes) {
    const copiedFolder = note.folderId === null ? undefined : copiedFolders.get(note.folderId);
    await copyNoteToOwner(
      tx,
      actor,
      { ...note, todoDueOn: note.todoDueOn === null ? null : toDueOnDay(note.todoDueOn) },
      target,
      copiedFolder?.folderId ?? null,
    );
  }
  return copiedFolders;
};
