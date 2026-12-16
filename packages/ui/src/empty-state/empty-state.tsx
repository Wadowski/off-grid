// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  EMPTY_STATE_DEFAULT_ICON_NAME,
  EMPTY_STATE_DEFAULT_ICON_SIZE,
  EMPTY_STATE_DEFAULT_ICON_TILE_SIZE,
  EMPTY_STATE_DEFAULT_PADDING,
} from "../constants.js";
import { Text } from "../text/text.js";
import { EmptyStateAction } from "./components/empty-state-action/empty-state-action.js";
import { EmptyStateIcon } from "./components/empty-state-icon/empty-state-icon.js";
import { emptyStateStyle } from "./styles.js";
import type { EmptyStateProps } from "./types.js";

export const EmptyState = ({
  testId,
  titleTextId,
  hintTextId,
  hintVariant = "caption",
  iconName = EMPTY_STATE_DEFAULT_ICON_NAME,
  iconTone = "accent",
  iconSize = EMPTY_STATE_DEFAULT_ICON_SIZE,
  iconTileSize = EMPTY_STATE_DEFAULT_ICON_TILE_SIZE,
  action,
  layout = "centered",
  padding = EMPTY_STATE_DEFAULT_PADDING,
  role,
}: EmptyStateProps) => (
  <div role={role} style={emptyStateStyle(layout, padding)} data-testid={testId}>
    {iconName === null ? null : (
      <EmptyStateIcon name={iconName} tone={iconTone} size={iconSize} tileSize={iconTileSize} />
    )}
    <Text variant="subheading" textId={titleTextId} />
    {hintTextId === undefined ? null : <Text variant={hintVariant} textId={hintTextId} />}
    {action === undefined ? null : <EmptyStateAction {...action} />}
  </div>
);
