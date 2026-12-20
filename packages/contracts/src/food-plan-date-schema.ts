// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

const isCalendarDate = (value: string): boolean =>
  new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

export const foodPlanDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isCalendarDate, "The date does not exist.");
