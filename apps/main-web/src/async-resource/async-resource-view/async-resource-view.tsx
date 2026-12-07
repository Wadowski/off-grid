// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CrossFade } from "@offgrid/ui";
import type { ReactNode } from "react";
import { AsyncResourceFailed } from "../async-resource-failed/async-resource-failed.js";
import type { AsyncResourceViewProps } from "./types.js";

export const AsyncResourceView = <T,>({
  resource,
  skeleton,
  isEmpty,
  empty,
  errorTextId,
  onRetry,
  fill,
  children,
}: AsyncResourceViewProps<T>) => {
  const isLoading = resource.status === "loading";

  const renderSettled = (): ReactNode => {
    if (resource.status === "loading") {
      return null;
    }
    if (resource.status === "failed") {
      return <AsyncResourceFailed errorTextId={errorTextId} onRetry={onRetry} />;
    }
    if (isEmpty?.(resource.data)) {
      return empty;
    }
    return children(resource.data);
  };

  return (
    <CrossFade isLoading={isLoading} skeleton={skeleton} fill={fill}>
      {isLoading ? null : renderSettled()}
    </CrossFade>
  );
};
