// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const foodMealPlanScopeSchema = z.enum(["personal", "family"]);

export const foodMealPlanScopeFilterSchema = z.enum(["mine", "family", "all"]);
