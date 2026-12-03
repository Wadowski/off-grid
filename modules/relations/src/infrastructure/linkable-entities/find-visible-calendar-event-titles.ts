// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { linkableEntityTypeSchema } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import type { LinkEndpoint } from "../../types.js";

export const findVisibleCalendarEventTitles = async (
  tx: ModuleTransaction,
  endpoints: readonly LinkEndpoint[],
): Promise<Array<LinkEndpoint & { readonly title: string }>> => {
  const calendarEndpoints = endpoints.filter(
    (endpoint) => endpoint.entityType === "calendar-event",
  );
  if (calendarEndpoints.length === 0) {
    return [];
  }
  const rows = await tx.relationsLinkableEntity.findMany({
    where: {
      isRemoved: false,
      OR: calendarEndpoints.map((endpoint) => ({
        entityType: endpoint.entityType,
        entityId: endpoint.entityId,
      })),
    },
    select: { entityType: true, entityId: true, title: true },
  });
  return rows.map((row) => ({
    entityType: linkableEntityTypeSchema.parse(row.entityType),
    entityId: row.entityId,
    title: row.title,
  }));
};
