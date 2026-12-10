// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem } from "../../../../../../notes/types.js";

export type TodoNoteCardProps = {
  readonly item: NoteListItem;
  readonly label: string | null;
  readonly to: string;
  readonly phone: boolean;
  readonly isPending: (index: number) => boolean;
  readonly onTick: (index: number) => void;
};
