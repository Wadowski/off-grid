// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { VisuallyHidden } from "../../../visually-hidden/visually-hidden.js";
import { mobileListAccessoryBarStyle } from "./styles.js";
import type { MobileListAccessoryBarProps } from "./types.js";

export const MobileListAccessoryBar = ({
  labels,
  testIds,
  count,
  composable,
  composing,
  bottomOffset,
  composeTextId,
  onCompose,
}: MobileListAccessoryBarProps) => {
  const countRegion = (
    <span aria-live="polite" data-testid={testIds.count}>
      <Text variant="caption" textId={labels.count} values={{ count }} />
    </span>
  );
  return (
    <div style={mobileListAccessoryBarStyle(bottomOffset)} data-testid={testIds.bar}>
      {composeTextId === undefined ? countRegion : <VisuallyHidden>{countRegion}</VisuallyHidden>}
      {composable ? (
        <Button
          variant="primary"
          size={composeTextId === undefined ? "icon" : "medium"}
          fullWidth={composeTextId !== undefined}
          ariaLabelTextId={composeTextId === undefined ? labels.compose : undefined}
          state={composing ? "loading" : "idle"}
          onClick={onCompose}
          data-testid={testIds.compose}
        >
          <MaterialIcon name="edit_square" size="22px" color="currentColor" />
          {composeTextId === undefined ? null : <Text variant="action" textId={composeTextId} />}
        </Button>
      ) : null}
    </div>
  );
};
