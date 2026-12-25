// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listMentionSchema } from "./list-mention-schema.js";

export const listMentionableListSchema = z.strictObject({
  users: z.array(listMentionSchema),
});
