// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import type { ListPaneNewButtonProps } from "./types.js";

export const ListPaneNewButton = ({
  composing,
  onClick,
  labelTextId,
  testId,
  fullWidth = true,
}: ListPaneNewButtonProps) => (
  <Button
    variant="primary"
    fullWidth={fullWidth}
    state={composing ? "loading" : "idle"}
    onClick={onClick}
    data-testid={testId}
  >
    <MaterialIcon name="edit_square" size="18px" color="currentColor" />
    <Text variant="action" textId={labelTextId} />
  </Button>
);
