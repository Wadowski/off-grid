// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Menu, Text, cssVar, MaterialIcon } from "@offgrid/ui";
import type { MenuAction } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { NOTE_SORT_OPTIONS } from "../../../../../../notes/constants.js";
import { sortMenuStyle } from "./styles.js";
import type { SortMenuProps } from "./types.js";

const isSelected = (
  option: SortMenuProps["value"],
  candidate: (typeof NOTE_SORT_OPTIONS)[number],
) => option.sort === candidate.sort && option.direction === candidate.direction;

export const SortMenu = ({ value, onChange }: SortMenuProps) => {
  const { t } = useTranslation();
  const items: MenuAction[] = NOTE_SORT_OPTIONS.map((option) => ({
    id: `${option.sort}-${option.direction}`,
    textId: option.labelTextId,
    icon: isSelected(value, option) ? "radio_button_checked" : "radio_button_unchecked",
    tone: "default",
    testId: `sort-option-${option.sort}-${option.direction}`,
    onSelect: () => onChange(option),
  }));
  const current =
    NOTE_SORT_OPTIONS.find((option) => isSelected(value, option)) ?? NOTE_SORT_OPTIONS[0];

  const triggerContent = (
    <>
      <Text variant="caption" textId={current.labelTextId} />
      <MaterialIcon name="expand_more" size="18px" color={cssVar("color-muted")} />
    </>
  );

  return (
    <div style={sortMenuStyle}>
      <Menu
        label={t("notes.mobile.sortLabel")}
        items={items}
        triggerTestId="notes-sort-trigger"
        menuTestId="notes-sort-menu"
        triggerContent={triggerContent}
      />
    </div>
  );
};
