// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const notesTrashListRowLabels = {
  untitled: "notes.list.untitled",
  deletedOn: "notes.trash.deletedOn",
  restore: "notes.trash.restore",
  deleteForGood: "notes.trash.deleteForGood",
} as const;

export const notesTrashListRowTestIds = {
  row: "trash-note-row",
  restore: "trash-note-restore",
  purge: "trash-note-purge",
} as const;
