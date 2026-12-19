// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const countKnownMealTypes = (
  tx: ModuleTransaction,
  codes: readonly string[],
): Promise<number> => tx.foodMealType.count({ where: { code: { in: [...codes] } } });
