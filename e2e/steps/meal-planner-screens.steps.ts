// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { discoveryMeal } from "../support/discovery-meals.js";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { createFamilyAs } from "../support/factories/files.js";
import { joinFamilyWithInvitation } from "../support/family-sessions.js";
import {
  allowOnlyViewing,
  familyIdOf,
  familyItemsOn,
  planFamilyMeal,
  waitForFamilyMembers,
} from "../support/food-family-meal-plan-helpers.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { SignedInPerson } from "../support/factories/notifications.js";
import { bearer, knownMeal, personOf } from "../support/food-meal-helpers.js";
import { scenarioClientAddress } from "../support/scenario-client-address.js";
import { webBaseUrl } from "../support/stack.js";
import type { FoodPlanListBody } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const PLANNER_PATH = "/meals/planner";
const DESKTOP_VIEWPORT = { width: 1280, height: 900 };
const PHONE_VIEWPORT = { width: 390, height: 844 };
const MEAL_SEARCH_URL = /\/api\/food\/meals(\?.*)?$/;
const PLAN_LIST_URL = /\/api\/food\/meal-plans\?/;
const PREP_WARNING_TEXT = "Start prep now: Proof dough";
const MAX_TAB_PRESSES = 80;
const FAMILY_ACCESS_URL = /\/api\/food\/meal-plan-access/;
const OWN_NAME = "Food";
const OTHER_NAME = "Other";

const signedInPages = new WeakSet<Page>();

const ensureFamily = async (world: ScenarioWorld, person: SignedInPerson): Promise<void> => {
  if (world.families.length > 0) {
    return;
  }
  world.families.push(await createFamilyAs(world.api, person.session, "Planner family"));
};
const openedDate = new WeakMap<Page, string>();
const failingPlans = new WeakSet<Page>();
const todayDate = (): string => new Date().toISOString().slice(0, 10);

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

const cellOf = (page: Page, date: string, foodType: string): Locator =>
  page.getByTestId(`meal-planner-${foodType}-${date}`);

const plannedItem = (page: Page, date: string, title: string): Locator =>
  sectionFor(page, date).locator("li", { hasText: title });

const itemIdOf = async (item: Locator): Promise<string> =>
  ((await item.getAttribute("data-testid")) ?? "").replace("planner-item-", "");

const openActions = async (page: Page, date: string, title: string): Promise<string> => {
  const itemId = await itemIdOf(plannedItem(page, date, title));
  await page.getByTestId(`planner-menu-${itemId}`).click();
  return itemId;
};

const pickMeal = async (dialog: Locator, title: string): Promise<void> => {
  await dialog.getByTestId("planner-add-search").fill(title);
  await dialog.getByRole("radio", { name: title }).check();
};

const startAdding = async (
  page: Page,
  title: string,
  date: string,
  foodType: string,
): Promise<Locator> => {
  await page.getByTestId(`planner-add-${foodType}-${date}`).click();
  const dialog = page.getByTestId("planner-add-dialog");
  await pickMeal(dialog, title);
  return dialog;
};

const startMoving = async (
  page: Page,
  title: string,
  from: string,
  to: string,
): Promise<Locator> => {
  const itemId = await openActions(page, from, title);
  await page.getByTestId(`planner-move-${itemId}`).click();
  const dialog = page.getByTestId("planner-move-dialog");
  await dialog.getByTestId(`planner-move-day-${to}`).click();
  return dialog;
};

const pressTabUntilFocused = async (page: Page, target: Locator): Promise<void> => {
  for (let press = 0; press < MAX_TAB_PRESSES; press += 1) {
    if (await target.evaluate((element) => element === document.activeElement)) {
      return;
    }
    await page.keyboard.press("Tab");
  }
  throw new Error("The keyboard did not reach the control.");
};

When(
  "the person adds {string} to {string} as {string}",
  async ({ page, world }, title: string, date: string, foodType: string) => {
    const dialog = await startAdding(page, discoveryMeal(world, title).title, date, foodType);
    await dialog.getByTestId("planner-add-save").click();
    await expect(cellOf(page, date, foodType).locator("li", { hasText: title })).toBeVisible();
  },
);

When(
  "the person adds {string} for {string} as {string} at {string} for {int} servings",
  async (
    { page, world },
    title: string,
    date: string,
    foodType: string,
    time: string,
    count: number,
  ) => {
    await page.getByTestId("planner-add").click();
    const dialog = page.getByTestId("planner-add-dialog");
    await dialog.getByTestId(`segmented-option-${foodType}`).click();
    await pickMeal(dialog, discoveryMeal(world, title).title);
    await dialog.getByTestId("planner-add-day").selectOption(date);
    await dialog.getByTestId("planner-add-time").fill(time);
    await dialog.getByTestId("planner-add-servings").fill(String(count));
    await dialog.getByTestId("planner-add-save").click();
    await expect(dialog).toHaveCount(0);
  },
);

Then(
  "{string} is planned on {string} at {string} for {int} servings",
  async ({ world }, title: string, date: string, time: string, count: number) => {
    const response = await world.api.get(`/api/food/meal-plans?from=${date}&to=${date}`, {
      headers: bearer(personOf(world, "food")),
    });
    const list = (await response.json()) as FoodPlanListBody;
    expect(list.plans.flatMap((plan) => plan.items)).toContainEqual(
      expect.objectContaining({
        title: discoveryMeal(world, title).title,
        startTime: time,
        servings: count,
      }),
    );
  },
);

When(
  "the person starts to add {string} to {string} as {string}",
  async ({ page, world }, title: string, date: string, foodType: string) => {
    await startAdding(page, discoveryMeal(world, title).title, date, foodType);
  },
);

Then("the meal {string} is ready to be added", async ({ page, world }, title: string) => {
  const dialog = page.getByTestId("planner-add-dialog");
  await expect(
    dialog.getByRole("radio", { name: discoveryMeal(world, title).title }),
  ).toBeChecked();
  await expect(dialog.getByTestId("planner-add-save")).toBeEnabled();
});

When(
  "the person starts to move {string} from {string} to {string}",
  async ({ page }, title: string, from: string, to: string) => {
    await startMoving(page, title, from, to);
  },
);

Then("the move can be saved", async ({ page }) => {
  await expect(page.getByTestId("planner-move-save")).toBeEnabled();
});

When(
  "the person moves {string} from {string} to {string} as {string}",
  async ({ page }, title: string, from: string, to: string, foodType: string) => {
    const dialog = await startMoving(page, title, from, to);
    await dialog.getByTestId(`segmented-option-${foodType}`).click();
    await dialog.getByTestId("planner-move-save").click();
    await expect(dialog).toHaveCount(0);
  },
);

When(
  "the person removes the planned meal {string} from {string}",
  async ({ page }, title: string, date: string) => {
    const itemId = await openActions(page, date, title);
    await page.getByTestId(`planner-remove-${itemId}`).click();
    await expect(plannedItem(page, date, title)).toHaveCount(0);
  },
);

Then(
  "the day {string} shows a total of {string}",
  async ({ page }, date: string, total: string) => {
    await expect(page.getByTestId(`planner-day-total-${date}`)).toHaveText(total);
  },
);

When("the person goes to the next week", async ({ page }) => {
  await page.getByRole("button", { name: "Next week" }).click();
});

When("the person chooses the day {string}", async ({ page }, date: string) => {
  await page.getByTestId(`planner-day-${date}`).click();
  openedDate.set(page, date);
});

When("the person opens the actions of {string}", async ({ page }, title: string) => {
  await openActions(page, currentDate(page), title);
});

Then("the actions to view, move and remove the meal are offered", async ({ page }) => {
  const sheet = page.getByTestId("planner-actions-sheet");
  await expect(sheet.getByRole("button", { name: "View meal" })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Move to another day" })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Remove from plan" })).toBeVisible();
});

When("the person views the planned meal {string}", async ({ page }, title: string) => {
  await openActions(page, currentDate(page), title);
  await page.getByRole("button", { name: "View meal" }).click();
});

Then("the details of the meal {string} open", async ({ page, world }, title: string) => {
  await expect(page).toHaveURL(new RegExp(`/meals/${knownMeal(world).id}$`));
  await expect(
    page.getByRole("heading", { name: discoveryMeal(world, title).title }),
  ).toBeVisible();
});

Given("there are no meals yet", async ({ page }) => {
  await page.route(MEAL_SEARCH_URL, (route) =>
    route.fulfill({ json: { meals: [], nextCursor: null } }),
  );
});

When(
  "the person opens the meal planner showing the week of {string}",
  async ({ page, world }, date: string) => {
    await openPlanner(page, world, date, DESKTOP_VIEWPORT);
  },
);

Then("the planner offers to create a meal", async ({ page }) => {
  await expect(page.getByText("You have no meals yet.")).toBeVisible();
  await expect(page.getByTestId("planner-create-meal")).toBeVisible();
});

When(
  "the person adds {string} to {string} as {string} using only the keyboard",
  async ({ page, world }, title: string, date: string, foodType: string) => {
    const meal = discoveryMeal(world, title).title;
    await page.getByTestId(`planner-add-${foodType}-${date}`).focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByTestId("planner-add-dialog");
    await pressTabUntilFocused(page, dialog.getByTestId("planner-add-search"));
    await page.keyboard.type(meal);
    const radio = dialog.getByRole("radio");
    await expect(radio).toHaveCount(1);
    await expect(radio).toHaveAccessibleName(new RegExp(meal));
    await pressTabUntilFocused(page, radio);
    await page.keyboard.press("Space");
    await pressTabUntilFocused(page, dialog.getByTestId("planner-add-save"));
    await page.keyboard.press("Enter");
    await expect(cellOf(page, date, foodType).locator("li", { hasText: title })).toBeVisible();
  },
);

const chooseActionByKeyboard = async (
  page: Page,
  date: string,
  title: string,
  action: "move" | "remove",
): Promise<void> => {
  const itemId = await itemIdOf(plannedItem(page, date, title));
  await page.getByTestId(`planner-menu-${itemId}`).focus();
  await page.keyboard.press("Enter");
  const entry = page.getByTestId(`planner-${action}-${itemId}`);
  await expect(entry).toBeVisible();
  await page.keyboard.press("End");
  if (action === "move") {
    await page.keyboard.press("ArrowUp");
  }
  await expect(entry).toBeFocused();
  await page.keyboard.press("Enter");
};

When(
  "the person moves {string} from {string} to {string} using only the keyboard",
  async ({ page }, title: string, from: string, to: string) => {
    await chooseActionByKeyboard(page, from, title, "move");
    const dialog = page.getByTestId("planner-move-dialog");
    await pressTabUntilFocused(page, dialog.getByTestId(`planner-move-day-${to}`));
    await page.keyboard.press("Enter");
    await pressTabUntilFocused(page, dialog.getByTestId("planner-move-save"));
    await page.keyboard.press("Enter");
    await expect(dialog).toHaveCount(0);
    await expect(plannedItem(page, to, title)).toBeVisible();
  },
);

When(
  "the person removes the planned meal {string} from {string} using only the keyboard",
  async ({ page }, title: string, date: string) => {
    await chooseActionByKeyboard(page, date, title, "remove");
    await expect(plannedItem(page, date, title)).toHaveCount(0);
  },
);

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

Then("the day view says the day has no meals and offers to add a breakfast", async ({ page }) => {
  await expect(page.getByTestId("planner-day-summary")).toContainText("Monday, no meals");
  await expect(page.getByRole("button", { name: "Add breakfast" })).toBeVisible();
});

Then(
  "the day view shows a warning that a prep step is overdue for {string}",
  async ({ page }, title: string) => {
    const item = sectionFor(page, currentDate(page)).locator("li", { hasText: title });
    await expect(item.getByRole("status").filter({ hasText: PREP_WARNING_TEXT })).toBeVisible();
  },
);

Given(
  "the person has planned the meal for today as {string}",
  async ({ world }, foodType: string) => {
    const response = await world.api.post(`/api/food/meal-plans/${todayDate()}/items`, {
      headers: bearer(personOf(world, "food")),
      data: { mealId: knownMeal(world).id, foodType },
    });
    expect(response.status()).toBe(201);
  },
);

Given("the planned meals are slow to load", async ({ page }) => {
  await page.route(PLAN_LIST_URL, () => undefined);
});

Given("the planned meals cannot be loaded", async ({ page }) => {
  failingPlans.add(page);
  await page.route(PLAN_LIST_URL, (route) =>
    failingPlans.has(page) ? route.abort() : route.continue(),
  );
});

When("the person opens the meal planner for this week on a desktop", async ({ page, world }) => {
  await openPlanner(page, world, todayDate(), DESKTOP_VIEWPORT);
  await expect(page.getByTestId("meal-planner-week")).toBeVisible();
});

When(
  "the person opens the move of {string} on {string}",
  async ({ page }, title: string, date: string) => {
    const itemId = await openActions(page, date, title);
    await page.getByTestId(`planner-move-${itemId}`).click();
  },
);

Then("the move cannot be saved", async ({ page }) => {
  await expect(page.getByTestId("planner-move-save")).toBeDisabled();
});

When(
  "the person moves {string} from {string} to the other date {string}",
  async ({ page }, title: string, from: string, to: string) => {
    const itemId = await openActions(page, from, title);
    await page.getByTestId(`planner-move-${itemId}`).click();
    const dialog = page.getByTestId("planner-move-dialog");
    await dialog.getByTestId("planner-move-date").fill(to);
    await dialog.getByTestId("planner-move-save").click();
    await expect(dialog).toHaveCount(0);
  },
);

When("the person goes to the previous week", async ({ page }) => {
  await page.getByRole("button", { name: "Previous week" }).click();
});

When("the person returns to today", async ({ page }) => {
  await page.getByRole("button", { name: "Today" }).click();
});

Then(
  "the week view shows {string} in the {string} row today",
  async ({ page }, title: string, foodType: string) => {
    await expect(cellOf(page, todayDate(), foodType).locator("li", { hasText: title })).toHaveCount(
      1,
    );
  },
);

Then("today is marked in the week view", async ({ page }) => {
  await expect(
    page.getByTestId("meal-planner-week").locator('[aria-current="date"]'),
  ).toContainText(String(new Date().getUTCDate()));
});

Then(
  "the week view rows start at {string}, {string}, {string} and {string}",
  async ({ page }, breakfast: string, lunch: string, dinner: string, snack: string) => {
    const week = page.getByTestId("meal-planner-week");
    for (const time of [breakfast, lunch, dinner, snack]) {
      await expect(week.getByText(time, { exact: true })).toBeVisible();
    }
  },
);

Then(
  "the planned meal on {string} is marked as having a newer version",
  async ({ page }, date: string) => {
    await expect(sectionFor(page, date).getByText("New version")).toBeVisible();
  },
);

Then("the planner shows that it is loading", async ({ page }) => {
  await expect(page.getByTestId("meal-planner-loading")).toBeVisible();
});

When("the person tries again once the planned meals can be loaded", async ({ page }) => {
  const retry = page.getByRole("button", { name: "Try again" });
  await expect(retry).toBeVisible();
  failingPlans.delete(page);
  await retry.click();
});

const slotItem = (page: Page, date: string, foodType: string): Locator =>
  cellOf(page, date, foodType).locator("li");

Given("the two people are in a family run by the other person", async ({ world }) => {
  const person = personOf(world, "food");
  const other = personOf(world, "foodOther");
  world.families.push(await createFamilyAs(world.api, other.session, "Planner family"));
  await joinFamilyWithInvitation(world.api, other.session, person.session, familyIdOf(world));
  await waitForFamilyMembers(world, "food", 2);
});

Given(
  "the person has planned the family meal for {string} as {string} for the other person only",
  async ({ world }, date: string, foodType: string) => {
    await planFamilyMeal(world, "food", date, foodType, ["foodOther"]);
    expect(world.response?.status).toBe(201);
  },
);

Given("the other person lets the person only view the family plan", async ({ world }) => {
  await allowOnlyViewing(world, "foodOther", "food");
});

Given("the family members cannot be loaded", async ({ page }) => {
  await page.route(FAMILY_ACCESS_URL, (route) => route.abort());
});

When("the person shows the {string} plans", async ({ page }, scope: string) => {
  await page
    .getByRole("group", { name: "Plans to show" })
    .getByRole("button", { name: scope })
    .click();
});

When(
  "the person starts a family meal {string} on {string} as {string}",
  async ({ page, world }, title: string, date: string, foodType: string) => {
    await page.getByTestId(`planner-add-${foodType}-${date}`).click();
    const dialog = page.getByTestId("planner-add-dialog");
    await dialog.getByRole("button", { name: "Family plan" }).click();
    await pickMeal(dialog, discoveryMeal(world, title).title);
  },
);

const chooseEater = async (page: Page, name: string, count: number): Promise<void> => {
  const dialog = page.getByTestId("planner-add-dialog");
  await dialog.getByRole("checkbox", { name: new RegExp(`^${name}`) }).check();
  await dialog.getByRole("spinbutton", { name: `Servings for ${name}` }).fill(String(count));
};

When(
  "the person chooses the other person to eat {float} servings",
  async ({ page }, count: number) => {
    await chooseEater(page, OTHER_NAME, count);
  },
);

When("the person chooses themselves to eat {float} servings", async ({ page }, count: number) => {
  await chooseEater(page, OWN_NAME, count);
});

Then("the family meal cannot be added", async ({ page }) => {
  await expect(page.getByTestId("planner-add-save")).toBeDisabled();
});

Then("the planner asks for servings above zero", async ({ page }) => {
  await expect(page.getByText("Enter servings above 0")).toBeVisible();
});

Then("the planner says the family members could not be loaded", async ({ page }) => {
  await expect(
    page.getByTestId("planner-add-dialog").getByText("The family members could not be loaded."),
  ).toBeVisible();
});

Then("the family planner has no serious accessibility violations", async ({ page }) => {
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});

When("the person adds the family meal", async ({ page }) => {
  const dialog = page.getByTestId("planner-add-dialog");
  await dialog.getByTestId("planner-add-save").click();
  await expect(dialog).toHaveCount(0);
});

Then("the family meal is ready to be added", async ({ page }) => {
  await expect(page.getByTestId("planner-add-save")).toBeEnabled();
});

Then(
  "the meal on {string} at {string} is marked {string}",
  async ({ page }, date: string, foodType: string, label: string) => {
    await expect(slotItem(page, date, foodType).getByText(label, { exact: true })).toBeVisible();
  },
);

Then(
  "the meal on {string} at {string} shows that the other person eats it",
  async ({ page }, date: string, foodType: string) => {
    await expect(
      slotItem(page, date, foodType).getByRole("img", { name: OTHER_NAME }),
    ).toBeVisible();
  },
);

Then(
  "the family meal on {string} gives the person {float} and the other person {float} servings",
  async ({ world }, date: string, own: number, others: number) => {
    const [item] = await familyItemsOn(world, "food", date);

    expect(item?.assignees).toHaveLength(2);
    for (const [key, servings] of [
      ["food", own],
      ["foodOther", others],
    ] as const) {
      expect(item?.assignees).toContainEqual(
        expect.objectContaining({ userId: personOf(world, key).session.userId, servings }),
      );
    }
  },
);

Then("the planner says the family plan can only be viewed", async ({ page }) => {
  await expect(
    page.getByRole("status").filter({ hasText: "You can view the family plan." }),
  ).toBeVisible();
});

Then("no meal can be added to the week", async ({ page }) => {
  await expect(page.getByTestId("planner-add")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Add / })).toHaveCount(0);
});

Then("the day view offers no meal to add", async ({ page }) => {
  await expect(page.getByRole("button", { name: /^Add / })).toHaveCount(0);
  await expect(page.getByText("Nothing planned").first()).toBeVisible();
});

Then(
  "the only action offered for {string} on {string} is to view it",
  async ({ page }, title: string, date: string) => {
    await openActions(page, date, title);
    await expect(page.getByRole("menuitem")).toHaveText(["View meal"]);
    await page.keyboard.press("Escape");
  },
);

When(
  "the person plans {string} for the other person on {string} as {string} using only the keyboard",
  async ({ page, world }, title: string, date: string, foodType: string) => {
    const meal = discoveryMeal(world, title).title;
    await page.getByTestId(`planner-add-${foodType}-${date}`).focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByTestId("planner-add-dialog");
    await pressTabUntilFocused(page, dialog.getByRole("button", { name: "Family plan" }));
    await page.keyboard.press("Enter");
    await pressTabUntilFocused(page, dialog.getByTestId("planner-add-search"));
    await page.keyboard.type(meal);
    const radio = dialog.getByRole("radio");
    await expect(radio).toHaveCount(1);
    await pressTabUntilFocused(page, radio);
    await page.keyboard.press("Space");
    await pressTabUntilFocused(page, dialog.getByRole("checkbox", { name: OTHER_NAME }));
    await page.keyboard.press("Space");
    await pressTabUntilFocused(page, dialog.getByTestId("planner-add-save"));
    await page.keyboard.press("Enter");
    await expect(dialog).toHaveCount(0);
  },
);
