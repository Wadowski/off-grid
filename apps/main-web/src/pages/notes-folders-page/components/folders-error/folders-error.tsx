// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { foldersErrorStyle } from "./styles.js";
import type { FoldersErrorProps } from "./types.js";

export const FoldersError = ({ onRetry }: FoldersErrorProps) => (
  <div style={foldersErrorStyle} role="alert" data-testid="folders-error">
    <Text variant="error" textId="notes.mobile.loadFailed" />
    <Button variant="secondary" onClick={onRetry} data-testid="folders-retry">
      <Text variant="action" textId="notes.rail.retry" />
    </Button>
  </div>
);
