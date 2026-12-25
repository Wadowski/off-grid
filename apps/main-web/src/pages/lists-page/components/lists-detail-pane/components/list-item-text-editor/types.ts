// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPickerPlacement } from "@offgrid/ui";

export type ListItemTextEditorProps = {
  readonly listId: string;
  readonly placement: MentionPickerPlacement;
  readonly initialText: string;
  readonly onSave: (text: string) => void;
  readonly onCancel: () => void;
};
