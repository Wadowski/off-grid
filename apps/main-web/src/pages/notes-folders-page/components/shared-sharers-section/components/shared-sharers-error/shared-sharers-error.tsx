// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { sharedSharersErrorStyle } from "./styles.js";
import type { SharedSharersErrorProps } from "./types.js";

export const SharedSharersError = ({ onRetry }: SharedSharersErrorProps) => (
  <div style={sharedSharersErrorStyle} role="alert" data-testid="shared-sharers-error">
    <Text variant="error" textId="notes.shared.loadFailed" />
    <Button variant="secondary" onClick={onRetry} data-testid="shared-sharers-retry">
      <Text variant="action" textId="notes.rail.retry" />
    </Button>
  </div>
);
