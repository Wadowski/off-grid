// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../button/button.js";
import { Text } from "../text/text.js";
import { railErrorStyle } from "./styles.js";
import type { RailErrorProps } from "./types.js";

export const RailError = ({
  onRetry,
  testId,
  messageTextId = "notes.rail.loadFailed",
}: RailErrorProps) => (
  <div style={railErrorStyle} data-testid={testId ?? "rail-error"}>
    <Text variant="error" role="alert" textId={messageTextId} />
    <Button variant="secondary" size="small" onClick={onRetry} data-testid="rail-retry">
      <Text variant="action" textId="notes.rail.retry" />
    </Button>
  </div>
);
