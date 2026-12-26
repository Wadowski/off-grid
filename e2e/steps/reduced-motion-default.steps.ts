// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { releaseEveryHeld } from "../support/release-held-get.js";
import { FILES_FOLDER_LOADING_TEST_ID } from "../support/skeleton-test-ids.js";

const { After, Then } = createBdd(test);

After(({ page }) => {
  releaseEveryHeld(page);
});

const SKELETON_SELECTOR = ".og-skeleton";
const SHIMMER_LOOP_SECONDS = 1.8;
const NO_MOTION_SECONDS = 0.001;
const INFINITE = "infinite";
const SINGLE_RUN = "1";

const shimmerTimingOf = (page: Page): Promise<{ iterations: string[]; seconds: number[] }> =>
  page.evaluate(
    ([testId, skeletonSelector]) => {
      const element = document.querySelector(`[data-testid="${testId}"] ${skeletonSelector}`);
      if (element === null) {
        return { iterations: [], seconds: [] };
      }
      const style = getComputedStyle(element, "::after");
      return {
        iterations: style.animationIterationCount.split(",").map((value) => value.trim()),
        seconds: style.animationDuration.split(",").map((value) => parseFloat(value.trim())),
      };
    },
    [FILES_FOLDER_LOADING_TEST_ID, SKELETON_SELECTOR] as const,
  );

Then("the loading skeleton does not shimmer", async ({ page }) => {
  const timing = await shimmerTimingOf(page);
  expect(timing.iterations).toEqual([SINGLE_RUN]);
  expect(timing.seconds.every((seconds) => seconds < NO_MOTION_SECONDS)).toBe(true);
});

Then("the loading skeleton shimmers slowly", async ({ page }) => {
  const timing = await shimmerTimingOf(page);
  expect(timing.iterations).toEqual([INFINITE]);
  expect(timing.seconds).toEqual([SHIMMER_LOOP_SECONDS]);
});
