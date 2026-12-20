// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Menu, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toStatusTextId } from "../../../../../../lists/items/to-status-text-id.js";
import { toStatusMenuActions } from "./to-status-menu-actions.js";
import type { ListItemStatusMenuProps } from "./types.js";

export const ListItemStatusMenu = ({ item, onSelect }: ListItemStatusMenuProps) => {
  const { t } = useTranslation();
  return (
    <Menu
      label={t("lists.items.status.menuLabel", { text: item.text })}
      items={toStatusMenuActions(item.listType, onSelect)}
      triggerTestId="list-item-status"
      menuTestId="list-item-status-menu"
      triggerContent={<Text variant="caption" textId={toStatusTextId(item.status)} />}
    />
  );
};
