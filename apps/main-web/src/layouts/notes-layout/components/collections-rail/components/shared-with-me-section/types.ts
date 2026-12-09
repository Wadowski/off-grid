// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSelection, SharedWithMeState } from "../../../../../../notes/types.js";

export type SharedWithMeSectionProps = {
  readonly shared: SharedWithMeState;
  readonly selection: NoteSelection;
};
