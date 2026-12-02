// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { RouteAttemptContext } from "../route-attempt-context/route-attempt-context.js";
import { RouteFallback } from "../route-fallback/route-fallback.js";
import { RouteChunkFailure } from "./components/route-chunk-failure/route-chunk-failure.js";
import type { RouteChunkBoundaryProps } from "./types.js";

export const RouteChunkBoundary = ({ variant, children }: RouteChunkBoundaryProps) => {
  const [attempt, setAttempt] = useState(0);
  const retry = () => setAttempt((current) => current + 1);
  return (
    <RouteAttemptContext.Provider value={attempt}>
      <ErrorBoundary FallbackComponent={RouteChunkFailure} onReset={retry}>
        <Suspense fallback={<RouteFallback variant={variant} />}>{children}</Suspense>
      </ErrorBoundary>
    </RouteAttemptContext.Provider>
  );
};
