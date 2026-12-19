// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listIdSchema } from "./list-id-schema.js";
import { userIdSchema } from "./user-id-schema.js";

export const listShareParamsSchema = z.object({
  id: listIdSchema,
  sharedWithUserId: userIdSchema,
});
