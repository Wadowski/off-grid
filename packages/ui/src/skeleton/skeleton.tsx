// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { skeletonStyle } from "./styles.js";
import type { SkeletonProps } from "./types.js";

export const Skeleton = ({ variant = "block", width, height, testId }: SkeletonProps) => (
  <span
    className="og-skeleton"
    aria-hidden="true"
    style={skeletonStyle(variant, width, height)}
    data-testid={testId}
  />
);
