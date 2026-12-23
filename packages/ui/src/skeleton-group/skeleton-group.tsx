// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../text/text.js";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.js";
import { skeletonGroupStyle } from "./styles.js";
import type { SkeletonGroupProps } from "./types.js";

export const SkeletonGroup = ({
  children,
  testId = "skeleton-group",
  labelTextId = "skeleton.loading",
}: SkeletonGroupProps) => (
  <div role="status" aria-busy="true" style={skeletonGroupStyle} data-testid={testId}>
    <div aria-hidden="true">{children}</div>
    <VisuallyHidden>
      <Text variant="caption" textId={labelTextId} />
    </VisuallyHidden>
  </div>
);
