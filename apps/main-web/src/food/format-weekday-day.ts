// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formatPlanDate } from "./format-plan-date.js";

export const formatWeekdayDay = (date: string, weekday: "short" | "long"): string =>
  `${formatPlanDate(date, { weekday })} ${formatPlanDate(date, { day: "numeric" })}`;
