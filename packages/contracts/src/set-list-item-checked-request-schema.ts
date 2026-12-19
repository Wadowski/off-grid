// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const setListItemCheckedRequestSchema = z.strictObject({
  expectedVersion: z.number().int().min(1),
});
