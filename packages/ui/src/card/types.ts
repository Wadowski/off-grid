// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type CardVariant = "raised" | "outlined";

export type CardProps = {
  readonly children: ReactNode;
  readonly variant?: CardVariant;
  readonly labelledBy?: string;
  readonly testId?: string;
};
