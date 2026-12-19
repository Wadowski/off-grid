// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { displayNameSchema } from "./display-name-schema.js";
import { userIdSchema } from "./user-id-schema.js";

export const listShareTargetSchema = z.strictObject({
  userId: userIdSchema,
  displayName: displayNameSchema,
});
