// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER, SMART_VIEW_ALL } from "./constants.js";
import type { NoteSelection } from "./types.js";

type NotesRouteParams = {
  readonly owner?: string;
  readonly folder?: string;
  readonly noteId?: string;
};

export const toNotesSelection = (
  { owner, folder, noteId }: NotesRouteParams,
  search: string,
): NoteSelection => ({
  owner: owner ?? PERSONAL_OWNER,
  folder: folder ?? SMART_VIEW_ALL,
  noteId: noteId ?? null,
  tags: new URLSearchParams(search).getAll("tag"),
});
