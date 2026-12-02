// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { HOURS_PER_DAY } from "../day-timeline/constants.js";

export const DAY_SKELETON_HOURS = Array.from({ length: HOURS_PER_DAY }, (_, hour) => hour);

export const DAY_SKELETON_BLOCKS = [
  { startHour: 1, durationHours: 2 },
  { startHour: 4, durationHours: 1 },
] as const;
