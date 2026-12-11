// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MenuAction } from "@offgrid/ui";

export type NoteActionsSheetProps = {
  readonly items: readonly MenuAction[];
  readonly triggerTestId: string;
};
