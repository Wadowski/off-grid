// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { RouteFallback } from "../route-fallback/route-fallback.js";
import { RouteChunkFailure } from "./components/route-chunk-failure/route-chunk-failure.js";
import type { RouteChunkBoundaryProps } from "./types.js";

export const RouteChunkBoundary = ({ variant, children }: RouteChunkBoundaryProps) => (
  <ErrorBoundary FallbackComponent={RouteChunkFailure}>
    <Suspense fallback={<RouteFallback variant={variant} />}>{children}</Suspense>
  </ErrorBoundary>
);
