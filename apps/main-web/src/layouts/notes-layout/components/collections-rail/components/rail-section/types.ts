// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type RailSectionProps = {
  readonly icon: string;
  readonly heading: ReactNode;
  readonly count?: number;
  readonly countLabel?: ReactNode;
  readonly children: ReactNode;
  readonly testId?: string;
};
