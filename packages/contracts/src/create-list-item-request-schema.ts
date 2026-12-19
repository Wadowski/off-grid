// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listItemStatusSchema } from "./list-item-status-schema.js";
import { listItemTextSchema } from "./list-item-text-schema.js";

export const createListItemRequestSchema = z.strictObject({
  text: listItemTextSchema,
  status: listItemStatusSchema.optional(),
});
