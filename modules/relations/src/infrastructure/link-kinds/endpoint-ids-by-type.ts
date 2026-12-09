// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { LinkEndpoint } from "../../types.js";

export const endpointIdsByType = (
  endpoints: readonly LinkEndpoint[],
): Map<LinkableEntityType, string[]> => {
  const grouped = new Map<LinkableEntityType, string[]>();
  for (const endpoint of endpoints) {
    const ids = grouped.get(endpoint.entityType) ?? [];
    grouped.set(endpoint.entityType, [...ids, endpoint.entityId]);
  }
  return grouped;
};
