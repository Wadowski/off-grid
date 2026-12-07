// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { RouteFallbackVariant } from "../route-fallback/types.js";

export type RouteChunkBoundaryProps = {
  readonly variant: RouteFallbackVariant;
  readonly children: ReactNode;
};
