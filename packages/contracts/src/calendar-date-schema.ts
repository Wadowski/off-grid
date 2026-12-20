// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { isCalendarDate } from "./is-calendar-date.js";

const CALENDAR_DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

export const calendarDateSchema = (messages: { format?: string; day?: string } = {}) =>
  z
    .string()
    .regex(CALENDAR_DATE_FORMAT, messages.format)
    .refine(isCalendarDate, messages.day);
