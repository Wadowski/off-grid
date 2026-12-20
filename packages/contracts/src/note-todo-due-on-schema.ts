// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarDateSchema } from "./calendar-date-schema.js";

export const noteTodoDueOnSchema = calendarDateSchema({
  format: "The end date must be a day in YYYY-MM-DD form.",
  day: "The end date must be a real calendar day.",
});
