// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem } from "./types.js";

export const splitPinnedNotes = (
  items: readonly NoteListItem[],
): { readonly pinned: readonly NoteListItem[]; readonly recent: readonly NoteListItem[] } => ({
  pinned: items.filter((item) => item.pinned),
  recent: items.filter((item) => !item.pinned),
});
