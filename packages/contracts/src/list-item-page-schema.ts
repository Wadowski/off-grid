// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listItemSchema } from "./list-item-schema.js";

export const listItemPageSchema = z.strictObject({
  items: z.array(listItemSchema),
});
