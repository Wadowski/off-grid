// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolder, NoteSelection } from "./types.js";

export const toNewFolderParent = (
  selection: NoteSelection,
  folders: readonly NoteFolder[],
): NoteFolder | null => folders.find((folder) => folder.id === selection.folder) ?? null;
