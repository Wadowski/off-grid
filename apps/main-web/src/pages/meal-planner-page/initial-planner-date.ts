// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toPlanDate } from "../../food/meal-plan-week.js";

const PLAN_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const initialPlannerDate = (requested: string | null): string =>
  requested !== null && PLAN_DATE_PATTERN.test(requested) ? requested : toPlanDate(new Date());
