// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type NutrientTileProps = {
  readonly label: ReactNode;
  readonly value: ReactNode;
  readonly details?: readonly { readonly id: string; readonly content: ReactNode }[];
  readonly testId?: string;
};
