// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EditableSharedNoteGroupRows } from "../../../notes/types.js";

export type LinkPickerSharedNotesProps = {
  readonly groups: readonly EditableSharedNoteGroupRows[];
  readonly disabled: boolean;
  readonly onChoose: (noteId: string, title: string) => void;
};
