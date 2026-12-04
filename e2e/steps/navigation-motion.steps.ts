// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { Then, When } = createBdd(test);

const BASE_SECONDS = 0.2;
const INSTANT_SECONDS = 0.075;
const NO_MOTION_SECONDS = 0.001;

const sidebarNavOf = (page: Page): Locator => page.getByTestId("app-nav");
const sidebarIndicatorOf = (page: Page): Locator => page.getByTestId("app-nav-indicator");
const tabBarOf = (page: Page): Locator => page.getByTestId("mobile-tab-bar");
const tabIndicatorOf = (page: Page): Locator => page.getByTestId("mobile-tab-bar-indicator");

const activeIndicatorOf = async (page: Page): Promise<Locator> =>
  (await tabBarOf(page).isVisible()) ? tabIndicatorOf(page) : sidebarIndicatorOf(page);

const transitionSecondsOf = (locator: Locator, property: string): Promise<number> =>
  locator.evaluate((element, wanted) => {
    const style = getComputedStyle(element);
    const properties = style.transitionProperty.split(",").map((value) => value.trim());
    const durations = style.transitionDuration.split(",").map((value) => parseFloat(value));
    const index = properties.indexOf(wanted);
    if (index === -1) {
      return -1;
    }
    return durations[index] ?? durations[0] ?? 0;
  }, property);

const indicatorMatchesActiveItem = (
  page: Page,
  navTestId: string,
  indicatorTestId: string,
  itemSelector: string,
): Promise<boolean> =>
  page.evaluate(
    ({ navTestId, indicatorTestId, itemSelector }) => {
      const nav = document.querySelector(`[data-testid="${navTestId}"]`);
      const indicator = document.querySelector<HTMLElement>(`[data-testid="${indicatorTestId}"]`);
      if (nav === null || indicator === null) {
        return false;
      }
      const items = [...nav.querySelectorAll(itemSelector)];
      const activeIndex = items.findIndex((item) => item.getAttribute("aria-current") === "page");
      const position = Number(indicator.style.getPropertyValue("--og-nav-index"));
      return activeIndex !== -1 && position === activeIndex;
    },
    { navTestId, indicatorTestId, itemSelector },
  );

const POSITION_TOLERANCE_PX = 2;

const expectIndicatorOnActiveItem = async (page: Page): Promise<void> => {
  const onPhone = await tabBarOf(page).isVisible();
  const indicator = onPhone ? tabIndicatorOf(page) : sidebarIndicatorOf(page);
  const active = (onPhone ? tabBarOf(page) : sidebarNavOf(page)).locator('[aria-current="page"]');
  await indicator.evaluate(async (element) => {
    await Promise.all(
      element.getAnimations().map((animation) => animation.finished.catch(() => undefined)),
    );
  });
  const [box, target] = await Promise.all([indicator.boundingBox(), active.boundingBox()]);
  expect(box, "indicator is rendered").not.toBeNull();
  expect(target, "active item is rendered").not.toBeNull();
  if (box === null || target === null) {
    return;
  }
  const offset = onPhone ? Math.abs(box.x - target.x) : Math.abs(box.y - target.y);
  expect(offset).toBeLessThanOrEqual(POSITION_TOLERANCE_PX);
};

When("Anna opens {string} from the sidebar", async ({ page }, label: string) => {
  await sidebarNavOf(page).getByRole("link", { name: label }).click();
});

When("Anna opens the settings page from the sidebar", async ({ page }) => {
  await page.locator(".og-sidebar").getByRole("link", { name: "Settings" }).click();
});

When("Anna hovers {string} in the sidebar", async ({ page }, label: string) => {
  await sidebarNavOf(page).getByRole("link", { name: label }).hover();
});

Then("the sidebar marks {string} as the active destination", async ({ page }, label: string) => {
  await expect(sidebarNavOf(page).getByRole("link", { name: label })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(
    await indicatorMatchesActiveItem(page, "app-nav", "app-nav-indicator", ".og-app-nav-item"),
  ).toBe(true);
});

Then("no sidebar destination is marked as the active destination", async ({ page }) => {
  await expect(sidebarNavOf(page).locator('[aria-current="page"]')).toHaveCount(0);
});

Then("the active indicator is hidden", async ({ page }) => {
  await expect(sidebarIndicatorOf(page)).toHaveAttribute("data-active", "false");
});

Then("the active indicator slides to the new destination", async ({ page }) => {
  await expectIndicatorOnActiveItem(page);
  const indicator = await activeIndicatorOf(page);
  expect(await transitionSecondsOf(indicator, "transform")).toBeCloseTo(BASE_SECONDS, 2);
});

Then("the active indicator jumps to the new destination", async ({ page }) => {
  await expectIndicatorOnActiveItem(page);
  const indicator = await activeIndicatorOf(page);
  expect(await transitionSecondsOf(indicator, "transform")).toBeLessThan(NO_MOTION_SECONDS);
});

Then(
  "the sidebar destination {string} changes its colour with a short transition",
  async ({ page }, label: string) => {
    const item = sidebarNavOf(page).getByRole("link", { name: label });
    expect(await transitionSecondsOf(item, "color")).toBeCloseTo(INSTANT_SECONDS, 3);
  },
);

Then(
  "the bottom navigation marks {string} as the active destination",
  async ({ page }, label: string) => {
    await expect(tabBarOf(page).getByRole("link", { name: label })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      await indicatorMatchesActiveItem(page, "mobile-tab-bar", "mobile-tab-bar-indicator", "a"),
    ).toBe(true);
  },
);

Then("the bell badge fades in", async ({ page }) => {
  const badge = page.getByTestId("header-bell-badge");
  await expect(badge).toBeVisible();
  const animationName = await badge.evaluate((element) => getComputedStyle(element).animationName);
  expect(animationName).toContain("og-header-bell-badge-fade");
});
