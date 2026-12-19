// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { cssVar } from "../../../css-var.js";
import { Menu } from "../../../menu/menu.js";
import type { MenuAction } from "../../../menu/types.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { mobileListSortMenuStyle } from "./styles.js";
import type { MobileListSortMenuProps, MobileListSortOption } from "./types.js";

const toMenuItem = (
  option: MobileListSortOption,
  selectedId: string,
  optionPrefix: string,
  onSelect: (id: string) => void,
): MenuAction => ({
  id: option.id,
  textId: option.labelTextId,
  icon: option.id === selectedId ? "radio_button_checked" : "radio_button_unchecked",
  tone: "default",
  testId: `${optionPrefix}-${option.id}`,
  onSelect: () => onSelect(option.id),
});

export const MobileListSortMenu = ({
  labels,
  testIds,
  options,
  selectedId,
  onSelect,
}: MobileListSortMenuProps) => {
  const { t } = useTranslation();
  const items = options.map((option) =>
    toMenuItem(option, selectedId, testIds.optionPrefix, onSelect),
  );
  const current = options.find((option) => option.id === selectedId);

  const triggerContent = (
    <>
      {current === undefined ? null : <Text variant="caption" textId={current.labelTextId} />}
      <MaterialIcon name="expand_more" size="18px" color={cssVar("color-muted")} />
    </>
  );

  return (
    <div style={mobileListSortMenuStyle}>
      <Menu
        label={t(labels.sortLabel)}
        items={items}
        triggerTestId={testIds.trigger}
        menuTestId={testIds.menu}
        triggerContent={triggerContent}
      />
    </div>
  );
};
