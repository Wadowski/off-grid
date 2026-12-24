// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { parseDateParam } from "../../calendar-views/view-navigation.js";
import { toPlanDate } from "../../food/meal-plan-week.js";

export const initialPlannerDate = (requested: string | null): string =>
  parseDateParam(requested) ?? toPlanDate(new Date());
