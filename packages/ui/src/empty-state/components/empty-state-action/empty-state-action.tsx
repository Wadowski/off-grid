// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { Text } from "../../../text/text.js";
import type { EmptyStateActionProps } from "./types.js";

export const EmptyStateAction = ({ textId, testId, onClick }: EmptyStateActionProps) => (
  <Button type="button" variant="secondary" onClick={onClick} data-testid={testId}>
    <Text variant="action" textId={textId} />
  </Button>
);
