// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarDateSchema } from "./calendar-date-schema.js";

export const foodPlanDateSchema = calendarDateSchema({ day: "The date does not exist." });
