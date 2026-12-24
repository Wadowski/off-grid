// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSummaryCardTestIds } from "../../../note-summary-card/types.js";

export const toNoteRowTestIds = (noteId: string): NoteSummaryCardTestIds => ({
  card: `note-row-${noteId}`,
  label: `note-label-${noteId}`,
  time: `note-date-${noteId}`,
  title: `note-title-${noteId}`,
  excerpt: `note-excerpt-${noteId}`,
  progress: `note-progress-${noteId}`,
  tags: `note-tags-${noteId}`,
  shared: `note-shared-${noteId}`,
});
