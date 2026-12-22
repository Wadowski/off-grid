// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const mealPlanEventTitle = (foodType: string, mealTitle: string): string => {
  const label = foodType.charAt(0).toUpperCase() + foodType.slice(1);
  return `${label}: ${mealTitle}`;
};
