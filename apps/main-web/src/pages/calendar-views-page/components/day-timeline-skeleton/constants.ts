// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const DAY_SKELETON_HOURS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

export const DAY_SKELETON_BLOCKS = [
  { startHour: 1, durationHours: 2 },
  { startHour: 4, durationHours: 1 },
] as const;
