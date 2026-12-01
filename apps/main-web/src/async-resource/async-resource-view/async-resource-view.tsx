// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { AsyncResourceFailed } from "../async-resource-failed/async-resource-failed.js";
import { useMinimumSkeletonTime } from "../use-minimum-skeleton-time.js";
import type { AsyncResourceViewProps } from "./types.js";

export const AsyncResourceView = <T,>({
  resource,
  skeleton,
  isEmpty,
  empty,
  errorTextId,
  onRetry,
  children,
}: AsyncResourceViewProps<T>) => {
  const displayedStatus = useMinimumSkeletonTime(resource.status);

  if (displayedStatus === "loading" || resource.status === "loading") {
    return <>{skeleton}</>;
  }
  if (resource.status === "failed") {
    return <AsyncResourceFailed errorTextId={errorTextId} onRetry={onRetry} />;
  }
  if (isEmpty?.(resource.data)) {
    return <>{empty}</>;
  }
  return <>{children(resource.data)}</>;
};
