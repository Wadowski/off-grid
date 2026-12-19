// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listShareAccessSchema } from "./list-share-access-schema.js";
import { userIdSchema } from "./user-id-schema.js";

export const createListShareRequestSchema = z.strictObject({
  sharedWithUserId: userIdSchema,
  accessType: listShareAccessSchema,
});
