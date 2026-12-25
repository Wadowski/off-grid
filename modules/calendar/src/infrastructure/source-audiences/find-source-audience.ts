// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { SOURCE_AUDIENCE_FIELDS } from "../../constants.js";
import type { SourceAudienceRecord, SourceKey } from "../../types.js";

export const findSourceAudience = async (
  tx: ModuleTransaction,
  { sourceType, sourceId }: SourceKey,
): Promise<SourceAudienceRecord | null> =>
  tx.calendarSourceAudience.findUnique({
    where: { sourceType_sourceId: { sourceType, sourceId } },
    select: SOURCE_AUDIENCE_FIELDS,
  });
