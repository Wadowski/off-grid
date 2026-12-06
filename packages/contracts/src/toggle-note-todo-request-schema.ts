// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const toggleNoteTodoRequestSchema = z.strictObject({
  checked: z.boolean(),
  expectedVersion: z.number().int().min(1),
});
