// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { sharedChipContentStyle } from "./styles.js";
import type { SharedChipProps } from "./types.js";

export const SharedChip = ({ onClick }: SharedChipProps) => (
  <Button
    type="button"
    variant="ghost"
    size="small"
    data-testid="note-shared-chip"
    onClick={onClick}
  >
    <span style={sharedChipContentStyle}>
      <MaterialIcon name="group" size="16px" color={cssVar("color-muted")} />
      <Text variant="caption" textId="notes.share.sharedChip" />
    </span>
  </Button>
);
