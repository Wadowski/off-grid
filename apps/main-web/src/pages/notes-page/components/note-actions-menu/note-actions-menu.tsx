// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Menu } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toNoteMenuItems } from "../../../../notes/to-note-menu-items.js";
import type { NoteActionsMenuProps } from "./types.js";

export const NoteActionsMenu = ({ actionIds, handlers, triggerTestId }: NoteActionsMenuProps) => {
  const { t } = useTranslation();
  const items = toNoteMenuItems(actionIds, handlers);
  if (items.length === 0) {
    return null;
  }
  return (
    <Menu
      label={t("notes.actions.menu.label")}
      items={items}
      triggerTestId={triggerTestId}
      menuTestId="note-actions-menu"
    />
  );
};
