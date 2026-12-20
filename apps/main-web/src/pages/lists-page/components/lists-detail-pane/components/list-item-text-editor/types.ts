// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListItemTextEditorProps = {
  readonly initialText: string;
  readonly onSave: (text: string) => void;
  readonly onCancel: () => void;
};
