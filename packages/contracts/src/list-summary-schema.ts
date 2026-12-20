// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { listRecordFieldsSchema } from "./list-record-fields-schema.js";

export const listSummarySchema = z
  .strictObject({
    ...listRecordFieldsSchema,
    itemCount: z.number().int().min(0),
    checkedCount: z.number().int().min(0),
    sharedWithCount: z.number().int().min(0),
  })
  .refine(
    (list) => hasExactlyOneOwner(list.ownerUserId, list.ownerFamilyId),
    "A list has exactly one owner: a user or a family.",
  );
