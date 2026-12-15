// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";

const localTodayIso = (): string => {
  const now = new Date();
  const pad = (value: number): string => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export const fillEventTimes = async (
  page: Page,
  times: { startTime: string; endTime: string },
): Promise<void> => {
  const today = localTodayIso();
  await page.getByLabel("Start date", { exact: true }).fill(today);
  await page.getByLabel("Start time", { exact: true }).fill(times.startTime);
  await page.getByLabel("End date", { exact: true }).fill(today);
  await page.getByLabel("End time", { exact: true }).fill(times.endTime);
};
