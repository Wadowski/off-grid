// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listItemIdSchema } from "./list-item-id-schema.js";

export const listItemParamsSchema = z.object({
  itemId: listItemIdSchema,
});
