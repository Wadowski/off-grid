// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteViewMode } from "../../../../../../notes/types.js";

export type ViewToggleProps = {
  readonly value: NoteViewMode;
  readonly onChange: (value: NoteViewMode) => void;
};
