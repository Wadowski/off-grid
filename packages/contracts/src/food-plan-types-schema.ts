// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const foodPlanTypeSchema = z.enum(["breakfast", "lunch", "dinner", "snack"]);

export const foodPlanItemStatusSchema = z.enum(["planned", "cooked", "skipped"]);

export const foodPlanStartTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
