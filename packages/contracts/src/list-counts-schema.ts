// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

const countSchema = z.number().int().min(0);

export const listCountsSchema = z.strictObject({
  all: countSchema,
  general: countSchema,
  shopping: countSchema,
  personal: countSchema,
  families: z.array(z.strictObject({ familyId: z.uuid(), count: countSchema })),
  trash: countSchema,
});
