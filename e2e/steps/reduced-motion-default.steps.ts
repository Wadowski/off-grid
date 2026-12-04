// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { Then } = createBdd(test);

const SKELETON_TEST_ID = "files-folder-loading";
const PULSE_CLASS = ".og-pulse";
const PULSE_SECONDS = 0.3;
const NO_MOTION_SECONDS = 0.001;

const pulseOf = (page: Page): Locator =>
  page.getByTestId(SKELETON_TEST_ID).locator(PULSE_CLASS).first();

const animationTimingOf = (locator: Locator): Promise<{ iterations: string; seconds: number }> =>
  locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      iterations: style.animationIterationCount.split(",")[0]?.trim() ?? "",
      seconds: parseFloat(style.animationDuration.split(",")[0] ?? "0"),
    };
  });

Then("the loading skeleton does not pulse", async ({ page }) => {
  const timing = await animationTimingOf(pulseOf(page));
  expect(timing.iterations).toBe("1");
  expect(timing.seconds).toBeLessThan(NO_MOTION_SECONDS);
});

Then("the loading skeleton pulses", async ({ page }) => {
  const timing = await animationTimingOf(pulseOf(page));
  expect(timing.iterations).toBe("infinite");
  expect(timing.seconds).toBeCloseTo(PULSE_SECONDS, 2);
});
