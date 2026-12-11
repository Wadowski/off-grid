// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableNoteRow } from "../../../../../notes/types.js";

export type LinkPickerNoteRowProps = {
  readonly row: LinkableNoteRow;
  readonly disabled: boolean;
  readonly onChoose: () => void;
};
