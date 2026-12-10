// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

const isRealCalendarDay = (value: string): boolean => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const noteTodoDueOnSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "The end date must be a day in YYYY-MM-DD form.")
  .refine(isRealCalendarDay, "The end date must be a real calendar day.");
