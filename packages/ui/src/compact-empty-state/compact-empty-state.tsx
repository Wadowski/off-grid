// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../text/text.js";
import { compactEmptyStateStyle } from "./styles.js";
import type { CompactEmptyStateProps } from "./types.js";

export const CompactEmptyState = ({ testId, titleTextId }: CompactEmptyStateProps) => (
  <div role="status" style={compactEmptyStateStyle} data-testid={testId}>
    <Text variant="caption" textId={titleTextId} />
  </div>
);
