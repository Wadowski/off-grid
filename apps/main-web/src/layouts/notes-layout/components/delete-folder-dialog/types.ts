// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolder, NoteOwner } from "../../../../notes/types.js";

export type DeleteFolderDialogProps = {
  readonly folder: NoteFolder;
  readonly owner: NoteOwner;
  readonly onClose: () => void;
};
