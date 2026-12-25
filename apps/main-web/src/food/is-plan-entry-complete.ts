// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { servingsSchema } from "@offgrid/contracts";
import type { PlanEntry } from "./types.js";

export const isPlanEntryComplete = ({ date, startTime, servings }: PlanEntry): boolean =>
  date !== "" &&
  startTime !== "" &&
  (servings === undefined || servingsSchema.safeParse(Number(servings)).success);
