// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolder, NoteOwner } from "../../../../notes/types.js";

export type FolderActionsMenuProps = {
  readonly folder: NoteFolder;
  readonly owner: NoteOwner;
};

export type FolderDialog = "newSubfolder" | "rename" | "trash";
