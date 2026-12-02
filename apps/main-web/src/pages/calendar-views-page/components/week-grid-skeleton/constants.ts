// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const WEEK_SKELETON_DAYS = [0, 1, 2, 3, 4, 5, 6] as const;
export const WEEK_SKELETON_HOURS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

export const WEEK_SKELETON_BLOCKS = [
  { column: 0, startHour: 1, durationHours: 2 },
  { column: 2, startHour: 3, durationHours: 2 },
  { column: 4, startHour: 0, durationHours: 1 },
  { column: 5, startHour: 4, durationHours: 3 },
] as const;
