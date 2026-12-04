// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";
import type { AsyncResource } from "../types.js";

export type AsyncResourceViewProps<T> = {
  readonly resource: AsyncResource<T>;
  readonly skeleton: ReactNode;
  readonly isEmpty?: (data: T) => boolean;
  readonly empty?: ReactNode;
  readonly errorTextId: ParseKeys;
  readonly onRetry: () => void;
  /** Let the content fill the parent's flex height (see CrossFade). */
  readonly fill?: boolean;
  readonly children: (data: T) => ReactNode;
};
