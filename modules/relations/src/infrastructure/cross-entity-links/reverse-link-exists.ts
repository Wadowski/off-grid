// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkEndpoint, ReverseLinkExistsRow } from "../../types.js";

export const reverseLinkExists = async (
  tx: ModuleTransaction,
  source: LinkEndpoint,
  target: LinkEndpoint,
): Promise<boolean> => {
  const rows = await tx.$queryRaw<ReverseLinkExistsRow[]>`
    SELECT relations.reverse_link_exists(
      ${source.entityType}, ${source.entityId}::uuid,
      ${target.entityType}, ${target.entityId}::uuid
    ) AS "reverseExists"
  `;
  return rows[0]?.reverseExists === true;
};
