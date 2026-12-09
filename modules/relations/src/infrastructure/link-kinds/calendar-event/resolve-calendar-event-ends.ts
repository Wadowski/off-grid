// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ResolvedLinkEnd } from "../../../types.js";

export const resolveCalendarEventEnds = async (
  tx: ModuleTransaction,
  entityIds: readonly string[],
): Promise<ResolvedLinkEnd[]> => {
  const rows = await tx.relationsLinkableEntity.findMany({
    where: {
      entityType: "calendar-event",
      entityId: { in: [...entityIds] },
      isRemoved: false,
      deletedAt: null,
    },
    select: { entityId: true, title: true },
  });
  return rows.map((row) => ({
    entityType: "calendar-event",
    entityId: row.entityId,
    title: row.title,
    access: "write",
    listable: true,
    details: {},
  }));
};
