// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { menuItemIconColor, menuItemStyle } from "./styles.js";
import type { MenuItemProps } from "./types.js";

export const MenuItem = ({
  textId,
  label,
  icon,
  tone,
  testId,
  role = "menuitem",
  tabIndex = -1,
  onSelect,
}: MenuItemProps) => (
  <button
    type="button"
    role={role}
    tabIndex={tabIndex}
    className="og-focusable"
    style={menuItemStyle(tone)}
    data-testid={testId}
    onClick={onSelect}
  >
    <MaterialIcon name={icon} size="1.25rem" color={menuItemIconColor(tone)} />
    {label !== undefined ? <Text variant="action" value={label} /> : null}
    {label === undefined && textId !== undefined ? <Text variant="action" textId={textId} /> : null}
  </button>
);
