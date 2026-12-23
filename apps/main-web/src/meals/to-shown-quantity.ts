// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { roundForDisplay } from "@offgrid/units";

export const toShownQuantity = (stored: number): number => {
  const rounded = roundForDisplay(stored);
  return rounded === 0 ? stored : rounded;
};
