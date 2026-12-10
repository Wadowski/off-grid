// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  NoteShare,
  NoteShareLevel,
} from "../../../../../../../../../../notes/shares/types.js";

export type ShareRowProps = {
  readonly share: NoteShare;
  readonly pending: boolean;
  readonly onChangeLevel: (userId: string, level: NoteShareLevel) => void;
  readonly onRemove: (userId: string) => void;
};
