// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedNoteEntry } from "../../types.js";

export const compareSharedNoteEntries = (a: SharedNoteEntry, b: SharedNoteEntry): number =>
  b.updatedAt.getTime() - a.updatedAt.getTime() || a.noteId.localeCompare(b.noteId);
