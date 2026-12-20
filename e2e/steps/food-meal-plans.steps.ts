// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import {
  itemsOnDay,
  knownPlanItem,
  lastPlanList,
  planBearer,
  PLANS_PATH,
  rememberPlanItem,
} from "../support/food-meal-plan-helpers.js";
import type { FoodPlanItemBody, FoodPlanListBody } from "../support/types.js";
import { knownMeal, personOf, recordResponse } from "../support/food-meal-helpers.js";

const { Given, When, Then } = createBdd(test);

const planMeal = async (
  world: ScenarioWorld,
  date: string,
  foodType: string,
  extra: Record<string, unknown> = {},
  mealId: string = knownMeal(world).id,
): Promise<void> => {
  await recordResponse(
    world,
    await world.api.post(`${PLANS_PATH}/${date}/items`, {
      headers: planBearer(personOf(world, "food")),
      data: { mealId, foodType, ...extra },
      failOnStatusCode: false,
    }),
  );
  rememberPlanItem(world);
};

const askForPlans = async (
  world: ScenarioWorld,
  from: string,
  to: string,
  key: "food" | "foodOther",
): Promise<void> =>
  recordResponse(
    world,
    await world.api.get(`${PLANS_PATH}?from=${from}&to=${to}`, {
      headers: planBearer(personOf(world, key)),
      failOnStatusCode: false,
    }),
  );

const firstItemOf = (world: ScenarioWorld): FoodPlanItemBody => {
  const item = itemsOnDay(lastPlanList(world), knownPlanItem(world).date)[0];
  if (item === undefined) {
    throw new Error("The planned meal is not in the list.");
  }
  return item;
};

const fetchPlanList = async (
  world: ScenarioWorld,
  from: string,
  to: string,
): Promise<FoodPlanListBody> => {
  await askForPlans(world, from, to, "food");
  return lastPlanList(world);
};

const currentItemVersion = async (world: ScenarioWorld): Promise<number> => {
  const item = knownPlanItem(world);
  const response = await world.api.get(`${PLANS_PATH}?from=${item.date}&to=${item.date}`, {
    headers: planBearer(personOf(world, "food")),
  });
  const list = (await response.json()) as FoodPlanListBody;
  return itemsOnDay(list, item.date).find((candidate) => candidate.id === item.id)?.version ?? 1;
};

const changeItem = async (
  world: ScenarioWorld,
  action: "update" | "move",
  data: Record<string, unknown>,
): Promise<void> => {
  const item = knownPlanItem(world);
  const url = `${PLANS_PATH}/${item.date}/items/${item.id}`;
  const payload = {
    headers: planBearer(personOf(world, "food")),
    data: { version: await currentItemVersion(world), ...data },
    failOnStatusCode: false,
  };
  const response =
    action === "move"
      ? await world.api.post(`${url}/move`, payload)
      : await world.api.patch(url, payload);
  await recordResponse(world, response);
  const moved = world.response?.body as FoodPlanItemBody | undefined;
  if (world.response?.status === 200 && moved?.date !== undefined) {
    world.foodPlanItem = { id: item.id, date: moved.date };
  }
};

Given(
  "the person has planned the meal for {string} as {string}",
  async ({ world }, date: string, foodType: string) => {
    await planMeal(world, date, foodType);
    expect(world.response?.status).toBe(201);
  },
);

When(
  "the person plans the meal for {string} as {string}",
  async ({ world }, date: string, foodType: string) => {
    await planMeal(world, date, foodType);
  },
);

When(
  "the person plans the meal for {string} as {string} at {string}",
  async ({ world }, date: string, foodType: string, startTime: string) => {
    await planMeal(world, date, foodType, { startTime });
  },
);

When(
  "the person plans an unknown meal for {string} as {string}",
  async ({ world }, date: string, foodType: string) => {
    await planMeal(world, date, foodType, {}, "5a0c2f3e-7d1b-4c8a-9e2f-3b4c5d6e7f80");
  },
);

When(
  "the person moves the planned meal to the food type {string}",
  async ({ world }, foodType: string) => {
    await changeItem(world, "move", { foodType });
  },
);

When("the person moves the planned meal to the day {string}", async ({ world }, date: string) => {
  await changeItem(world, "move", { date });
});

When("the person marks the planned meal as {string}", async ({ world }, status: string) => {
  await changeItem(world, "update", { status });
});

When("the person removes the planned meal", async ({ world }) => {
  const item = knownPlanItem(world);
  await recordResponse(
    world,
    await world.api.delete(`${PLANS_PATH}/${item.date}/items/${item.id}`, {
      headers: planBearer(personOf(world, "food")),
      failOnStatusCode: false,
    }),
  );
});

When(
  "the person asks for the plans from {string} to {string}",
  async ({ world }, from: string, to: string) => {
    await askForPlans(world, from, to, "food");
  },
);

When(
  "the other person asks for the plans from {string} to {string}",
  async ({ world }, from: string, to: string) => {
    await askForPlans(world, from, to, "foodOther");
  },
);

When(
  "the person switches the planned meal to version {int}",
  async ({ world }, versionNumber: number) => {
    await changeItem(world, "update", { versionNumber });
  },
);

Then("it is created", ({ world }) => {
  expect(world.response?.status).toBe(201);
});

Then(
  "the planned meal starts at {string} for {int} minutes",
  ({ world }, startTime: string, minutes: number) => {
    expect(world.response?.body).toMatchObject({ startTime, durationMinutes: minutes });
  },
);

Then("the planned meal is a {string} on {string}", ({ world }, foodType: string, date: string) => {
  expect(world.response?.body).toMatchObject({ foodType, date });
});

Then("the planned meal has the status {string}", ({ world }, status: string) => {
  expect(world.response?.body).toMatchObject({ status });
});

Then("the day {string} has no planned meals", async ({ world }, date: string) => {
  expect(itemsOnDay(await fetchPlanList(world, date, date), date)).toEqual([]);
});

Then("the plan for {string} has {int} items", async ({ world }, date: string, count: number) => {
  expect(itemsOnDay(await fetchPlanList(world, date, date), date)).toHaveLength(count);
});

Then("the plans are on the days {string}", ({ world }, dates: string) => {
  expect(lastPlanList(world).plans.map((plan) => plan.date)).toEqual(dates.split(","));
});

Then("the plans are empty", ({ world }) => {
  expect(lastPlanList(world).plans).toEqual([]);
});

Then(
  "the planned meal is at version {int} with a newer version available",
  ({ world }, versionNumber: number) => {
    expect(firstItemOf(world)).toMatchObject({ versionNumber, newerVersionAvailable: true });
  },
);

Then(
  "the planned meal is at version {int} with no newer version",
  ({ world }, versionNumber: number) => {
    expect(firstItemOf(world)).toMatchObject({ versionNumber, newerVersionAvailable: false });
  },
);
