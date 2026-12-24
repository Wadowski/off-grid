// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCardTestIds } from "@offgrid/ui";

export const toNoteRowTestIds = (noteId: string): ListCardTestIds => ({
  card: `note-row-${noteId}`,
  label: `note-label-${noteId}`,
  time: `note-date-${noteId}`,
  title: `note-title-${noteId}`,
  excerpt: `note-excerpt-${noteId}`,
  progress: `note-progress-${noteId}`,
  tags: `note-tags-${noteId}`,
  shared: `note-shared-${noteId}`,
});
