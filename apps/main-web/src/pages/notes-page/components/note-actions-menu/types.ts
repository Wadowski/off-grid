// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteMenuActionId, NoteMenuHandlers } from "../../../../notes/types.js";

export type NoteActionsMenuProps = {
  readonly actionIds: readonly NoteMenuActionId[];
  readonly handlers: NoteMenuHandlers;
  readonly triggerTestId: string;
  readonly narrow: boolean;
};
