// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { registryOf } from "../support/held-get-registry.js";
import { releaseHeld } from "../support/release-held-get.js";
import { test } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const CREATE_FAMILY_PATH = "/families/new";
const SETTINGS_FAMILIES_PATH = "/settings/families";
const CALENDAR_AGENDA_PATH = "/calendar/agenda";
const FAMILIES_ROUTE = "**/api/families";
const SAVE_KEY = "family-save";
const CREATE_BUTTON_TEST_ID = "create-family-submit";
const SPINNER_TEST_ID = "button-spinner";
const LIVE_STATUS_TEST_ID = "button-live-status";
const FAMILY_NAME_FIELD_LABEL = "Family or Household Name";
const CALENDAR_FILTER_TEST_ID = "calendar-filter";
const CALENDAR_FILTER_CHEVRON_TEST_ID = "calendar-filter-chevron";
const BASE_SECONDS = 0.2;
const FAST_SECONDS = 0.15;
const INSTANT_SECONDS = 0.075;
const NO_MOTION_SECONDS = 0.001;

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

const checkMarkTransitionSecondsOf = (checkbox: Locator): Promise<number> =>
  checkbox.evaluate((element) => {
    const style = getComputedStyle(element, "::after");
    return parseFloat(style.transitionDuration.split(",")[0] ?? "0");
  });

const idleSizeOf = new WeakMap<Page, { width: number; height: number }>();

const holdFamilySave = async (page: Page): Promise<void> => {
  const released = new Promise<void>((resolve) => {
    registryOf(page).set(SAVE_KEY, resolve);
  });
  await page.route(FAMILIES_ROUTE, async (route) => {
    if (route.request().method() !== "POST") {
      await route.continue();
      return;
    }
    await released;
    await route.continue();
  });
};

const openCreateFamily = async (page: Page): Promise<void> => {
  await page.goto(`${webBaseUrl()}${CREATE_FAMILY_PATH}`);
  await expect(page.getByTestId(CREATE_BUTTON_TEST_ID)).toBeVisible();
};

const createButtonOf = (page: Page): Locator => page.getByTestId(CREATE_BUTTON_TEST_ID);

const sizeOf = (locator: Locator): Promise<{ width: number; height: number }> =>
  locator.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return { width: box.width, height: box.height };
  });

const statusTextOf = (page: Page): Locator =>
  createButtonOf(page).getByTestId(LIVE_STATUS_TEST_ID);

const familyNameShellOf = (page: Page): Locator =>
  page.locator(".og-text-field-shell").filter({ has: page.getByLabel(FAMILY_NAME_FIELD_LABEL) });

const calendarFilterTriggerOf = (page: Page): Locator =>
  page.getByTestId(`${CALENDAR_FILTER_TEST_ID}-trigger`);

const calendarFilterCheckboxesOf = (page: Page): Locator =>
  page.getByTestId(`${CALENDAR_FILTER_TEST_ID}-panel`).getByRole("checkbox");

Given("the family save request is held", async ({ page }) => {
  await holdFamilySave(page);
});

When(
  "Anna creates a family named {string} and the save is still pending",
  async ({ page }, name: string) => {
    await openCreateFamily(page);
    await page.getByLabel(FAMILY_NAME_FIELD_LABEL).fill(name);
    idleSizeOf.set(page, await sizeOf(createButtonOf(page)));
    await createButtonOf(page).click();
    await expect(page.getByTestId(SPINNER_TEST_ID)).toBeVisible();
  },
);

Then("the create family button shows a spinner", async ({ page }) => {
  await expect(page.getByTestId(SPINNER_TEST_ID)).toBeVisible();
  await expect(createButtonOf(page)).toHaveAttribute("aria-busy", "true");
});

Then("the create family button keeps its size", async ({ page }) => {
  expect(await sizeOf(createButtonOf(page))).toEqual(idleSizeOf.get(page));
});

Then("assistive technology announces {string}", async ({ page }, text: string) => {
  await expect(statusTextOf(page)).toHaveText(text);
  await expect(statusTextOf(page)).toHaveAttribute("role", "status");
});

When("the family save finishes", async ({ page }) => {
  releaseHeld(page, SAVE_KEY);
});

Then("Anna sees {string} in her families", async ({ page }, name: string) => {
  await expect.poll(() => new URL(page.url()).pathname).toBe(SETTINGS_FAMILIES_PATH);
  await expect(page.getByText(name)).toBeVisible();
});

When("Anna submits the create family form with an empty name", async ({ page }) => {
  await openCreateFamily(page);
  await createButtonOf(page).click();
});

Then("the family name field shakes once when the error appears", async ({ page }) => {
  const shell = familyNameShellOf(page);
  await expect(shell).toHaveClass(/og-text-field-shake/);
  const shake = await shell.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      name: style.animationName,
      iterations: style.animationIterationCount,
    };
  });
  expect(shake).toEqual({ name: "og-shake", iterations: "1" });
});

When("Anna hovers the create family button", async ({ page }) => {
  await openCreateFamily(page);
  await createButtonOf(page).hover();
});

const hoverOverlayOf = (page: Page): Promise<{ opacity: string; seconds: number }> =>
  createButtonOf(page).evaluate((element) => {
    const style = getComputedStyle(element, "::before");
    return { opacity: style.opacity, seconds: parseFloat(style.transitionDuration) };
  });

Then("the create family button changes its colour with a short transition", async ({ page }) => {
  await expect.poll(async () => (await hoverOverlayOf(page)).opacity).toBe("1");
  expect((await hoverOverlayOf(page)).seconds).toBeCloseTo(INSTANT_SECONDS, 3);
});

When("Anna opens the calendar filter picker", async ({ page }) => {
  await page.goto(`${webBaseUrl()}${CALENDAR_AGENDA_PATH}`);
  await calendarFilterTriggerOf(page).click();
});

When("Anna checks the first calendar in the picker", async ({ page }) => {
  await calendarFilterCheckboxesOf(page).first().click();
});

Then("the calendar check mark animates in with a short transition", async ({ page }) => {
  expect(await checkMarkTransitionSecondsOf(calendarFilterCheckboxesOf(page).first())).toBeCloseTo(
    FAST_SECONDS,
    2,
  );
});

Then("the calendar filter chevron is rotated to show it is open", async ({ page }) => {
  await expect(calendarFilterTriggerOf(page)).toHaveAttribute("aria-expanded", "true");
  expect(
    await transitionSecondsOf(page.getByTestId(CALENDAR_FILTER_CHEVRON_TEST_ID), "transform"),
  ).toBeCloseTo(BASE_SECONDS, 2);
});

Then("the create family button spinner does not loop", async ({ page }) => {
  const spinner = page.getByTestId(SPINNER_TEST_ID);
  const motion = await spinner.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      iterations: style.animationIterationCount,
      duration: parseFloat(style.animationDuration),
    };
  });
  expect(motion.iterations).toBe("1");
  expect(motion.duration).toBeLessThan(NO_MOTION_SECONDS);
});

Then("the create family form has no accessibility violations", async ({ page }) => {
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});
