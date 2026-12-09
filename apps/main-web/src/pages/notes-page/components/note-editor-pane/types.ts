// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type NoteEditorPaneProps = {
  readonly owner: string;
  readonly folder: string;
  readonly noteId: string | null;
};
