// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { asyncResourceFailedStyle } from "./styles.js";
import type { AsyncResourceFailedProps } from "./types.js";

export const AsyncResourceFailed = ({ errorTextId, onRetry }: AsyncResourceFailedProps) => (
  <div style={asyncResourceFailedStyle} data-testid="async-resource-failed">
    <Text variant="error" role="alert" textId={errorTextId} />
    <Button type="button" variant="secondary" onClick={onRetry} data-testid="async-resource-retry">
      <Text variant="action" textId="asyncResource.retry" />
    </Button>
  </div>
);
