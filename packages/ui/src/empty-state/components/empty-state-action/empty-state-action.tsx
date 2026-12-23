// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import type { EmptyStateActionProps } from "./types.js";

export const EmptyStateAction = ({
  textId,
  testId,
  onClick,
  variant = "secondary",
  iconName,
}: EmptyStateActionProps) => (
  <Button type="button" variant={variant} onClick={onClick} data-testid={testId}>
    {iconName === undefined ? null : (
      <MaterialIcon name={iconName} size="1.125rem" color="currentColor" />
    )}
    <Text variant="action" textId={textId} />
  </Button>
);
