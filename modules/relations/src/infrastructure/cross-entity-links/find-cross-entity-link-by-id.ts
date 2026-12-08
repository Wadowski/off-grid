// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { CrossEntityLinkRecord } from "../../types.js";
import { toCrossEntityLinkRecord } from "./to-cross-entity-link-record.js";

export const findCrossEntityLinkById = async (
  tx: ModuleTransaction,
  linkId: string,
): Promise<CrossEntityLinkRecord | null> => {
  const row = await tx.relationsCrossEntityLink.findUnique({ where: { linkId } });
  return row === null ? null : toCrossEntityLinkRecord(row);
};
