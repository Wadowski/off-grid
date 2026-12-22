// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export interface MealPlanItemEventInput {
  readonly userId: string;
  readonly sourceVersion: number;
  readonly itemId: string;
  readonly date: string;
  readonly foodType: string;
  readonly startTime: string;
  readonly durationMinutes: number;
  readonly title: string;
}
