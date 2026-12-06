// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const noteVersionConflictSchema = z.strictObject({
  code: z.literal("VERSION_CONFLICT"),
  message: z.string().min(1).max(200),
  currentVersion: z.number().int().min(1),
});
