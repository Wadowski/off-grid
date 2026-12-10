// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolder, NoteOwner } from "../../../../../../notes/types.js";

export type OwnerFolderTreeProps = {
  readonly label: string;
  readonly owner: NoteOwner;
  readonly folders: readonly NoteFolder[];
  readonly selectedFolderId: string | null;
  readonly onSelectFolder: (folderId: string) => void;
  readonly testId?: string;
};
