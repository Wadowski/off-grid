// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { Then } = createBdd(test);

const MOTION_BASE_SECONDS = 0.2;
const NO_MOTION_SECONDS = 0.001;
const ORIGIN_TOLERANCE_PX = 1;

const TOP_RIGHT = { x: 1, y: 0 };
const BOTTOM_RIGHT = { x: 1, y: 1 };
const BOTTOM_CENTRE = { x: 0.5, y: 1 };

const actionsMenuOf = (page: Page): Locator => page.getByRole("menu");

const uploadPanelOf = (page: Page): Locator => page.getByTestId("upload-queue-panel");

const longestTransitionSeconds = (locator: Locator): Promise<number> =>
  locator.evaluate((element) =>
    Math.max(
      ...getComputedStyle(element)
        .transitionDuration.split(",")
        .map((value) => parseFloat(value)),
    ),
  );

const longestAnimationSeconds = (locator: Locator): Promise<number> =>
  locator.evaluate((element) =>
    Math.max(
      ...getComputedStyle(element)
        .animationDuration.split(",")
        .map((value) => parseFloat(value)),
    ),
  );

// The transform origin is in unscaled layout pixels, so it is compared with the
// layout size (offsetWidth/offsetHeight), not the animated bounding box.
const expectOrigin = async (
  locator: Locator,
  expected: { readonly x: number; readonly y: number },
): Promise<void> => {
  const actual = await locator.evaluate((element) => {
    const [x = "0", y = "0"] = getComputedStyle(element).transformOrigin.split(" ");
    return {
      x: parseFloat(x),
      y: parseFloat(y),
      width: (element as HTMLElement).offsetWidth,
      height: (element as HTMLElement).offsetHeight,
    };
  });
  expect(Math.abs(actual.x - expected.x * actual.width)).toBeLessThanOrEqual(ORIGIN_TOLERANCE_PX);
  expect(Math.abs(actual.y - expected.y * actual.height)).toBeLessThanOrEqual(ORIGIN_TOLERANCE_PX);
};

Then("the actions menu animates its opening", async ({ page }) => {
  const seconds = await longestTransitionSeconds(actionsMenuOf(page));
  expect(seconds).toBeCloseTo(MOTION_BASE_SECONDS, 2);
});

Then("the actions menu does not animate", async ({ page }) => {
  const seconds = await longestTransitionSeconds(actionsMenuOf(page));
  expect(seconds).toBeLessThan(NO_MOTION_SECONDS);
});

Then("the actions menu opens below its trigger from the top right corner", async ({ page }) => {
  const menu = actionsMenuOf(page);
  await expect(menu).toHaveAttribute("data-placement", "below");
  await expectOrigin(menu, TOP_RIGHT);
});

Then(
  "the floating upload panel animates its opening from the bottom right corner",
  async ({ page }) => {
    const panel = uploadPanelOf(page);
    await expect(panel).toHaveAttribute("data-placement", "corner");
    expect(await longestAnimationSeconds(panel)).toBeCloseTo(MOTION_BASE_SECONDS, 2);
    await expectOrigin(panel, BOTTOM_RIGHT);
  },
);

Then("the floating upload panel animates its opening from the bottom centre", async ({ page }) => {
  const panel = uploadPanelOf(page);
  await expect(panel).toHaveAttribute("data-placement", "sheet");
  expect(await longestAnimationSeconds(panel)).toBeCloseTo(MOTION_BASE_SECONDS, 2);
  await expectOrigin(panel, BOTTOM_CENTRE);
});
