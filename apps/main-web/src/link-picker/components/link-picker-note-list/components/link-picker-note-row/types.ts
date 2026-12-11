// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EditableSharedNoteRow } from "../../../../../notes/types.js";

export type LinkPickerNoteCaptionTextId =
  "linkPicker.owner.personal" | "linkPicker.owner.family" | "linkPicker.canEdit";

export type LinkPickerNoteRowProps = {
  readonly row: EditableSharedNoteRow;
  readonly captionTextId: LinkPickerNoteCaptionTextId;
  readonly disabled: boolean;
  readonly onChoose: () => void;
};
