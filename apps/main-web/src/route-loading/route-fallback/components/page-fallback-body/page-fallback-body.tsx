// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { routeFallbackStackStyle } from "../../styles.js";

export const PageFallbackBody = () => (
  <div style={routeFallbackStackStyle}>
    <Skeleton variant="line" width="40%" />
    <Skeleton variant="block" />
    <Skeleton variant="block" />
    <Skeleton variant="block" />
  </div>
);
