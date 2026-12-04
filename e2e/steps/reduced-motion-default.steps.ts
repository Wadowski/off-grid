// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { Then } = createBdd(test);

const SKELETON_TEST_ID = "files-folder-loading";
const PULSE_CLASS = ".og-pulse";
const PULSE_SECONDS = 0.3;
const NO_MOTION_SECONDS = 0.001;

const pulseTimingOf = (page: Page): Promise<{ iterations: string; seconds: number }> =>
  page.evaluate(
    ([testId, pulseSelector]) => {
      const element = document.querySelector(`[data-testid="${testId}"] ${pulseSelector}`);
      if (element === null) {
        return { iterations: "missing", seconds: -1 };
      }
      const style = getComputedStyle(element);
      return {
        iterations: style.animationIterationCount.split(",")[0]?.trim() ?? "",
        seconds: parseFloat(style.animationDuration.split(",")[0] ?? "0"),
      };
    },
    [SKELETON_TEST_ID, PULSE_CLASS] as const,
  );

Then("the loading skeleton does not pulse", async ({ page }) => {
  const timing = await pulseTimingOf(page);
  expect(timing.iterations).toBe("1");
  expect(timing.seconds).toBeLessThan(NO_MOTION_SECONDS);
});

Then("the loading skeleton pulses", async ({ page }) => {
  const timing = await pulseTimingOf(page);
  expect(timing.iterations).toBe("infinite");
  expect(timing.seconds).toBeCloseTo(PULSE_SECONDS, 2);
});
