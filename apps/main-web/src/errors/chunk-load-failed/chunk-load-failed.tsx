// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { chunkLoadFailedStyle } from "./styles.js";
import type { ChunkLoadFailedProps } from "./types.js";

export const ChunkLoadFailed = ({ onRetry }: ChunkLoadFailedProps) => (
  <div role="alert" data-testid="chunk-load-failed" style={chunkLoadFailedStyle}>
    <Text variant="error" textId="errors.chunkLoadFailed" />
    <Button onClick={onRetry}>
      <Text variant="action" textId="errors.retry" />
    </Button>
  </div>
);
