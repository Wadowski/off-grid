// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareAccessSchema } from "@offgrid/contracts";
import { makeExcerpt } from "../../domain/notes/make-excerpt.js";
import type { DirectoryEntry, NoteRow, NoteShareFullRow, SharedNoteEntry } from "../../types.js";
import { displayNameOf } from "./display-name-of.js";

export const toSharedNoteEntries = (
  shares: readonly NoteShareFullRow[],
  notes: readonly NoteRow[],
  sharers: readonly DirectoryEntry[],
): SharedNoteEntry[] =>
  notes.flatMap((note) => {
    const share = shares.find((candidate) => candidate.noteId === note.noteId);
    if (share === undefined) {
      return [];
    }
    return [
      {
        sharedByUserId: share.sharedByUserId,
        sharedByDisplayName: displayNameOf(sharers, share.sharedByUserId),
        noteId: note.noteId,
        title: note.title,
        excerpt: makeExcerpt(note.content),
        color: note.color,
        accessType: noteShareAccessSchema.parse(share.accessType),
        updatedAt: note.updatedAt,
      },
    ];
  });
