// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem, NoteOwner, NoteViewMode } from "../../../../../../notes/types.js";

export type RecentNotesSectionProps = {
  readonly owner: NoteOwner;
  readonly folder: string;
  readonly notes: readonly NoteListItem[];
  readonly viewMode: NoteViewMode;
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly onLoadMore: () => void;
};
