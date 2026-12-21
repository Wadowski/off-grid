// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { SignedInPerson } from "../support/factories/notifications.js";
import { personOf } from "../support/food-meal-helpers.js";
import { scenarioClientAddress } from "../support/scenario-client-address.js";
import { webBaseUrl } from "../support/stack.js";

const { When, Then } = createBdd(test);

const PLANNER_PATH = "/meals/planner";
const DESKTOP_VIEWPORT = { width: 1280, height: 900 };
const PHONE_VIEWPORT = { width: 390, height: 844 };
const NO_MEALS_TEXT = "No meals are planned for this day.";
const PREP_WARNING_TEXT = "Start the prep for this meal now:";
const PREP_LABEL = "Proof dough";

const signedInPages = new WeakSet<Page>();
const peopleWithFamily = new WeakSet<SignedInPerson>();

const ensureFamily = async (world: ScenarioWorld, person: SignedInPerson): Promise<void> => {
  if (peopleWithFamily.has(person)) {
    return;
  }
  const response = await world.api.post("/api/families", {
    headers: { authorization: `Bearer ${person.session.accessToken}` },
    data: { name: "Planner family" },
    failOnStatusCode: false,
  });
  expect(response.status(), "the person could not create their family").toBe(201);
  peopleWithFamily.add(person);
};
const openedDate = new WeakMap<Page, string>();

const ensureSignedIn = async (page: Page, person: SignedInPerson): Promise<void> => {
  if (signedInPages.has(page)) {
    return;
  }
  await page.setExtraHTTPHeaders({ "x-forwarded-for": scenarioClientAddress() });
  await page.goto(`${webBaseUrl()}/sign-in`);
  await page.getByTestId("sign-in-email").fill(person.email);
  await page.getByTestId("sign-in-password").fill(person.password);
  await page.getByTestId("sign-in-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"));
  await expect(page.getByTestId("shell-content-skeleton")).toHaveCount(0);
  signedInPages.add(page);
};

const openPlanner = async (
  page: Page,
  world: ScenarioWorld,
  date: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  const person = personOf(world, "food");
  await ensureFamily(world, person);
  await ensureSignedIn(page, person);
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${PLANNER_PATH}?date=${date}`);
  openedDate.set(page, date);
};

const sectionFor = (page: Page, date: string) =>
  page.locator(`[data-testid="meal-planner-day-column"][data-date="${date}"]`);

const addDays = (date: string, days: number): string => {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
};

const currentDate = (page: Page): string => {
  const date = openedDate.get(page);
  if (date === undefined) {
    throw new Error("The planner has not been opened in this scenario.");
  }
  return date;
};

When(
  "the person opens the meal planner for the week of {string} on a desktop",
  async ({ page, world }, date: string) => {
    await openPlanner(page, world, date, DESKTOP_VIEWPORT);
    await expect(page.getByTestId("meal-planner-week")).toBeVisible();
  },
);

When(
  "the person opens the meal planner for {string} on a phone",
  async ({ page, world }, date: string) => {
    await openPlanner(page, world, date, PHONE_VIEWPORT);
    await expect(page.getByTestId("meal-planner-day")).toBeVisible();
  },
);

When(
  "the person adds {string} to {string} as {string}",
  async ({ page }, title: string, date: string, foodType: string) => {
    const container = page.getByTestId(`meal-planner-${foodType}-${date}`);
    await page.getByTestId(`planner-add-${date}`).click();
    const dialog = page.getByTestId("planner-add-dialog");
    await dialog.locator("select").nth(0).selectOption(foodType);
    await dialog.locator("select").nth(1).selectOption({ label: title });
    await dialog.getByRole("button", { name: "Add", exact: true }).click();
    await expect(container.locator("li", { hasText: title })).toBeVisible();
  },
);

When(
  "the person removes the planned meal {string} from {string}",
  async ({ page }, title: string, date: string) => {
    const item = sectionFor(page, date).locator("li", { hasText: title });
    const testId = (await item.getAttribute("data-testid")) ?? "";
    const itemId = testId.replace("planner-item-", "");
    await page.getByTestId(`planner-menu-${itemId}`).click();
    await page.getByTestId(`planner-remove-${itemId}`).click();
    await expect(item).toHaveCount(0);
  },
);

When("the person goes to the next day", async ({ page }) => {
  const date = currentDate(page);
  await page.getByRole("button", { name: "Next" }).click();
  openedDate.set(page, addDays(date, 1));
  await expect(sectionFor(page, addDays(date, 1)).first()).toBeVisible();
});

Then(
  "the week view shows {string} in the {string} row on {string}",
  async ({ page }, title: string, foodType: string, date: string) => {
    await expect(
      page.getByTestId(`meal-planner-${foodType}-${date}`).locator("li", { hasText: title }),
    ).toHaveCount(1);
  },
);

Then(
  "the week view does not show {string} on {string}",
  async ({ page }, title: string, date: string) => {
    await expect(sectionFor(page, date).locator("li", { hasText: title })).toHaveCount(0);
  },
);

Then(
  "the day view shows {string} under {string}",
  async ({ page }, title: string, foodType: string) => {
    const date = currentDate(page);
    await expect(
      page.getByTestId(`meal-planner-${foodType}-${date}`).locator("li", { hasText: title }),
    ).toHaveCount(1);
  },
);

Then("the day view says there are no meals planned for this day", async ({ page }) => {
  await expect(page.getByText(NO_MEALS_TEXT)).toBeVisible();
});

Then(
  "the day view shows a warning that a prep step is overdue for {string}",
  async ({ page }, title: string) => {
    const item = sectionFor(page, currentDate(page)).locator("li", { hasText: title });
    const warning = item.getByRole("status").filter({ hasText: PREP_WARNING_TEXT });
    await expect(warning).toBeVisible();
    await expect(warning).toContainText(PREP_LABEL);
  },
);
