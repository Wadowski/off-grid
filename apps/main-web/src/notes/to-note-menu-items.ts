// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MenuAction } from "@offgrid/ui";
import { NOTE_MENU_ACTION_META } from "./constants.js";
import type { NoteMenuActionId, NoteMenuHandlers } from "./types.js";

export const toNoteMenuItems = (
  actionIds: readonly NoteMenuActionId[],
  handlers: NoteMenuHandlers,
): MenuAction[] =>
  actionIds.flatMap((id) => {
    const onSelect = handlers[id];
    if (onSelect === undefined) {
      return [];
    }
    const meta = NOTE_MENU_ACTION_META[id];
    return [
      {
        id,
        textId: meta.textId,
        icon: meta.icon,
        tone: meta.tone,
        testId: `note-action-${id}`,
        onSelect,
      },
    ];
  });
