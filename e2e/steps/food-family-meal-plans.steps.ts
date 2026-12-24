// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import {
  askForFamilyPlan,
  familyHeaders,
  familyIdOf,
  familyItemsOn,
  planFamilyMeal,
} from "../support/food-family-meal-plan-helpers.js";
import { knownPlanItem, PLANS_PATH, planBearer } from "../support/food-meal-plan-helpers.js";
import { personOf, recordResponse } from "../support/food-meal-helpers.js";
import { joinFamilyWithInvitation, leaveFamily } from "../support/family-sessions.js";
import { test } from "../support/fixtures.js";
import type { FoodPlanListBody } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const ACCESS_PATH = "/api/food/meal-plan-access";

Given("the two people are in one family", async ({ world }) => {
  const admin = personOf(world, "food").session;
  const joiner = personOf(world, "foodOther").session;
  const created = await world.api.post("/api/families", {
    headers: { authorization: `Bearer ${admin.accessToken}` },
    data: { name: "Meal family" },
    failOnStatusCode: false,
  });
  expect(created.status()).toBe(201);
  world.families.push((await created.json()) as { id: string; name: string });
  await joinFamilyWithInvitation(world.api, admin, joiner, familyIdOf(world));
  await eventually(
    async () => {
      const response = await world.api.get(ACCESS_PATH, {
        headers: familyHeaders(world, "foodOther"),
        failOnStatusCode: false,
      });
      expect(response.status()).toBe(200);
      expect(((await response.json()) as { members: unknown[] }).members).toHaveLength(2);
    },
    { timeout: 15_000 },
  );
});

Given(
  "the person has planned the meal for the family on {string} as {string}",
  async ({ world }, date: string, foodType: string) => {
    await planFamilyMeal(world, "food", date, foodType);
    expect(world.response?.status).toBe(201);
  },
);

Given(
  "the person has planned the meal for the family on {string} as {string} for the other person",
  async ({ world }, date: string, foodType: string) => {
    await planFamilyMeal(world, "food", date, foodType, "foodOther");
    expect(world.response?.status).toBe(201);
  },
);

When(
  "the person plans the meal for the family on {string} as {string}",
  async ({ world }, date: string, foodType: string) => {
    await planFamilyMeal(world, "food", date, foodType);
  },
);

When(
  "the person plans the meal for the family on {string} as {string} for the other person",
  async ({ world }, date: string, foodType: string) => {
    await planFamilyMeal(world, "food", date, foodType, "foodOther");
  },
);

When(
  "the other person plans a meal for the family on {string} as {string}",
  async ({ world }, date: string, foodType: string) => {
    await planFamilyMeal(world, "foodOther", date, foodType);
  },
);

When("the person changes the family meal to be eaten by the person", async ({ world }) => {
  const item = knownPlanItem(world);
  const current = (await familyItemsOn(world, "food", item.date))[0];
  await recordResponse(
    world,
    await world.api.put(`${PLANS_PATH}/${item.date}/items/${item.id}/assignees`, {
      headers: familyHeaders(world, "food"),
      data: {
        version: current?.version,
        assignees: [{ userId: personOf(world, "food").session.userId }],
      },
      failOnStatusCode: false,
    }),
  );
  expect(world.response?.status).toBe(200);
});

Given("the person lets the other person only view the family plan", async ({ world }) => {
  const userId = personOf(world, "foodOther").session.userId;
  const response = await world.api.put(`${ACCESS_PATH}/${userId}`, {
    headers: familyHeaders(world, "food"),
    data: { access: "view" },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(200);
});

Given("the other person has left the family", async ({ world }) => {
  await leaveFamily(world.api, personOf(world, "foodOther").session, familyIdOf(world));
});

When("the other person asks for the family plan of {string}", async ({ world }, date: string) => {
  await askForFamilyPlan(world, "foodOther", date);
});

Then(
  "the other person sees {string} in the family plan of {string}",
  async ({ world }, title: string, date: string) => {
    const items = await familyItemsOn(world, "foodOther", date);

    expect(items.map((item) => item.title)).toEqual([title]);
  },
);

Then(
  "the person has both an own plan and a family plan on {string}",
  async ({ world }, date: string) => {
    const response = await world.api.get(`${PLANS_PATH}?from=${date}&to=${date}&scope=all`, {
      headers: {
        ...planBearer(personOf(world, "food")),
        "x-offgrid-family-id": familyIdOf(world),
      },
    });
    const { plans } = (await response.json()) as FoodPlanListBody;

    expect(plans.map((plan) => [plan.date, plan.scope])).toEqual([
      [date, "personal"],
      [date, "family"],
    ]);
  },
);

Then(
  "the family meal of {string} is eaten by the other person only",
  async ({ world }, date: string) => {
    const [item] = await familyItemsOn(world, "food", date);

    expect(item?.everyone).toBe(false);
    expect(item?.assignees.map((assignee) => assignee.userId)).toEqual([
      personOf(world, "foodOther").session.userId,
    ]);
  },
);

Then("the family meal of {string} is eaten by the person only", async ({ world }, date: string) => {
  const [item] = await familyItemsOn(world, "food", date);

  expect(item?.everyone).toBe(false);
  expect(item?.assignees.map((assignee) => assignee.userId)).toEqual([
    personOf(world, "food").session.userId,
  ]);
});

Then("the family meal of {string} is eaten by everyone", async ({ world }, date: string) => {
  const [item] = await familyItemsOn(world, "food", date);

  expect(item).toMatchObject({ everyone: true, assignees: [] });
});
