// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { Text } from "../../../text/text.js";
import { listPaneErrorStyle } from "./styles.js";
import type { ListPaneErrorProps } from "./types.js";

export const ListPaneError = ({ labels, testIds, onRetry }: ListPaneErrorProps) => (
  <div style={listPaneErrorStyle} data-testid={testIds.root}>
    <Text variant="error" role="alert" textId={labels.message} />
    <Button type="button" variant="secondary" onClick={onRetry} data-testid={testIds.retry}>
      <Text variant="action" textId={labels.retry} />
    </Button>
  </div>
);
