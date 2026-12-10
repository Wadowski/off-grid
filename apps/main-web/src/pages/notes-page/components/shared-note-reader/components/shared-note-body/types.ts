// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedNote } from "../../../../../../notes/types.js";

export type SharedNoteBodyProps = {
  readonly note: SharedNote;
  readonly sharerName: string | null;
};
