// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type {
  ActingContext,
  LinkEndpoint,
  LinkKindAdapters,
  ResolvedLinkEnd,
} from "../../types.js";
import { endpointIdsByType } from "./endpoint-ids-by-type.js";

export const resolveLinkEnds = async (
  adapters: LinkKindAdapters,
  tx: ModuleTransaction,
  acting: ActingContext,
  endpoints: readonly LinkEndpoint[],
): Promise<ResolvedLinkEnd[]> => {
  const resolved = await Promise.all(
    [...endpointIdsByType(endpoints)].map(
      ([entityType, entityIds]) => adapters[entityType]?.resolveEnds(tx, acting, entityIds) ?? [],
    ),
  );
  return resolved.flat();
};
