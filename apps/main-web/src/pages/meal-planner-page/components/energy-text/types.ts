// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";

export type EnergyTextProps = {
  readonly amount: number;
  readonly partial: boolean;
  readonly style?: CSSProperties;
  readonly testId?: string;
};
