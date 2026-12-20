// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PrepStep } from "./types.js";

const MINUTE_MS = 60 * 1000;

export const planStart = (date: string, startTime: string): Date =>
  new Date(`${date}T${startTime}:00`);

export const overduePrepLabels = (
  steps: readonly PrepStep[],
  start: Date,
  now: Date,
): readonly string[] =>
  steps.flatMap((step) =>
    step.prepLeadTimeMinutes !== null &&
    step.prepLabel !== null &&
    now.getTime() > start.getTime() - step.prepLeadTimeMinutes * MINUTE_MS
      ? [step.prepLabel]
      : [],
  );
