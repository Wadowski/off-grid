// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type CrossFadeProps = {
  readonly isLoading: boolean;
  readonly skeleton: ReactNode;
  /** Pass the parent's flex height on to the content so it can fill and scroll. */
  readonly fill?: boolean;
  readonly children: ReactNode;
};
