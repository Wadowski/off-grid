// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const foodUnitCodeSchema = z.enum(["g", "ml", "piece"]);

const foodUnitSchema = z.object({
  code: foodUnitCodeSchema,
  kind: z.enum(["mass", "volume", "count"]),
});

export const foodUnitListSchema = z.object({
  units: z.array(foodUnitSchema),
});
