// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { mobileListAccessoryBarStyle } from "./styles.js";
import type { MobileListAccessoryBarProps } from "./types.js";

export const MobileListAccessoryBar = ({
  labels,
  testIds,
  count,
  composable,
  composing,
  bottomOffset,
  onCompose,
}: MobileListAccessoryBarProps) => (
  <div style={mobileListAccessoryBarStyle(bottomOffset)} data-testid={testIds.bar}>
    <div aria-live="polite" data-testid={testIds.count}>
      <Text variant="caption" textId={labels.count} values={{ count }} />
    </div>
    {composable ? (
      <Button
        variant="primary"
        size="icon"
        ariaLabelTextId={labels.compose}
        state={composing ? "loading" : "idle"}
        onClick={onCompose}
        data-testid={testIds.compose}
      >
        <MaterialIcon name="edit_square" size="22px" color="currentColor" />
      </Button>
    ) : null}
  </div>
);
