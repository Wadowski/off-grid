// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../button/button.js";
import { foldersErrorStyle } from "./styles.js";
import type { FoldersErrorProps } from "./types.js";

export const FoldersError = ({
  message,
  retryLabel,
  onRetry,
  testId,
  retryTestId,
}: FoldersErrorProps) => (
  <div style={foldersErrorStyle} role="alert" data-testid={testId}>
    {message}
    <Button variant="secondary" onClick={onRetry} data-testid={retryTestId}>
      {retryLabel}
    </Button>
  </div>
);
