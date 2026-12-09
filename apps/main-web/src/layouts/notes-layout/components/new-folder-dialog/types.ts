// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteOwner } from "../../../../notes/types.js";

export type NewFolderDialogProps = {
  readonly owner: NoteOwner;
  readonly onCreated: () => void;
  readonly onClose: () => void;
};
