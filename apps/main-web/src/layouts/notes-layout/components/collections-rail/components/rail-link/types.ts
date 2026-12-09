// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type RailLinkProps = {
  readonly to: string;
  readonly icon: string;
  readonly selected: boolean;
  readonly count?: number;
  readonly children: ReactNode;
  readonly testId?: string;
};
