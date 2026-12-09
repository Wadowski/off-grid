// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { sharedWithMeRowStyle } from "./styles.js";

export const SharedWithMeRow = () => (
  <div style={sharedWithMeRowStyle} data-testid="shared-with-me-placeholder">
    <MaterialIcon name="group" size="20px" color={cssVar("color-muted")} />
    <Text variant="caption" textId="notes.rail.sharedPlaceholder" />
  </div>
);
