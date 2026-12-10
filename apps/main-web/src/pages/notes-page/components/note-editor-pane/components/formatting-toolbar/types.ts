// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFormat } from "../../../../../../notes/types.js";

export type FormattingToolbarProps = {
  readonly onFormat: (format: NoteFormat) => void;
  readonly onLink: () => void;
  readonly docked?: boolean;
  readonly keyboardInset?: number;
};
