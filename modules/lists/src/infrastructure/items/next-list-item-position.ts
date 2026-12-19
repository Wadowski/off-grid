// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const nextListItemPosition = async (
  tx: ModuleTransaction,
  listId: string,
): Promise<number> => {
  const result = await tx.listsItem.aggregate({
    where: { listId },
    _max: { position: true },
  });
  return (result._max.position ?? 0) + 1;
};
