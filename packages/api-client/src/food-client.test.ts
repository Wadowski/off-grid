// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { createApiClient, createFoodClient } from "./index.js";

const BASE_URL = "http://localhost:3000/api";
const INGREDIENT_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f";
const CREATOR_ID = "7c2e9d1b-4a6f-4b8e-9c3d-2f1a0b9e8d7c";
const NOW = "2026-12-19T10:00:00.000Z";

const ingredient = {
  id: INGREDIENT_ID,
  name: "Oats",
  categoryCode: "grains",
  unit: "g",
  nutrients: [{ code: "protein", amount: 13.5 }],
  allergenCodes: [],
  dietTypeCodes: ["vegan"],
  translations: {},
  createdBy: CREATOR_ID,
  archivedAt: null,
  createdAt: NOW,
  updatedAt: NOW,
  version: 1,
};

const foodWith = (body: unknown, status = 200) => {
  const transport = vi.fn<typeof fetch>().mockImplementation(
    async () =>
      new Response(body === undefined ? null : JSON.stringify(body), {
        status,
        headers: { "content-type": "application/json" },
      }),
  );
  const client = createApiClient({ baseUrl: BASE_URL, fetch: transport });
  return { food: createFoodClient(client), transport };
};

describe("createFoodClient searchIngredients", () => {
  it("sends the search and category as query values and parses the page", async () => {
    const { food, transport } = foodWith({ ingredients: [ingredient], nextCursor: "next-1" });

    const page = await food.searchIngredients({ q: "oat", category: "grains", limit: 10 });

    expect(page.nextCursor).toBe("next-1");
    expect(page.ingredients[0]?.name).toBe("Oats");
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(
      `${BASE_URL}/food/ingredients?q=oat&category=grains&includeArchived=false&limit=10`,
    );
    expect(init?.method).toBe("GET");
  });

  it("refuses a page that does not match the schema", async () => {
    const { food } = foodWith({ ingredients: [{ id: INGREDIENT_ID }], nextCursor: null });

    await expect(food.searchIngredients({})).rejects.toThrow();
  });
});

describe("createFoodClient ingredient writes", () => {
  it("posts a new ingredient and parses the created row", async () => {
    const { food, transport } = foodWith(ingredient, 201);

    const created = await food.createIngredient({
      name: "Oats",
      categoryCode: "grains",
      unit: "g",
      nutrients: [{ code: "protein", amount: 0 }],
    });

    expect(created.version).toBe(1);
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/food/ingredients`);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      name: "Oats",
      categoryCode: "grains",
      unit: "g",
      nutrients: [{ code: "protein", amount: 0 }],
    });
  });

  it("patches an ingredient with the version it was read at", async () => {
    const { food, transport } = foodWith({ ...ingredient, name: "Rolled oats", version: 2 });

    await food.updateIngredient(INGREDIENT_ID, { version: 1, name: "Rolled oats" });

    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/food/ingredients/${INGREDIENT_ID}`);
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ version: 1, name: "Rolled oats" });
  });

  it("posts to the archive route", async () => {
    const { food, transport } = foodWith({ ...ingredient, archivedAt: NOW });

    const archived = await food.archiveIngredient(INGREDIENT_ID);

    expect(archived.archivedAt).toBe(NOW);
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/food/ingredients/${INGREDIENT_ID}/archive`);
    expect(init?.method).toBe("POST");
  });

  it("refuses a request that is not valid before it is sent", async () => {
    const { food, transport } = foodWith(ingredient, 201);

    await expect(
      food.createIngredient({ name: "   ", categoryCode: "grains", unit: "g" }),
    ).rejects.toThrow();
    expect(transport).not.toHaveBeenCalled();
  });
});

describe("createFoodClient reference lists", () => {
  it("parses the unit, nutrient, allergen and diet type lists", async () => {
    const { food } = foodWith({ units: [{ code: "g", kind: "mass" }] });
    await expect(food.listUnits()).resolves.toEqual({
      units: [{ code: "g", kind: "mass" }],
    });
  });

  it("creates a category from its name", async () => {
    const { food, transport } = foodWith({ code: "seeds", name: "Seeds" }, 201);

    const category = await food.createCategory("Seeds");

    expect(category).toEqual({ code: "seeds", name: "Seeds" });
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/food/ingredient-categories`);
    expect(JSON.parse(String(init?.body))).toEqual({ name: "Seeds" });
  });
});

describe("createFoodClient meal plans", () => {
  const MEAL_ID = "9a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
  const VERSION_ID = "0f1e2d3c-4b5a-4968-8778-6a5b4c3d2e1f";
  const ITEM_ID = "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";
  const item = {
    id: ITEM_ID,
    date: "2026-03-01",
    foodType: "breakfast",
    startTime: "08:00",
    durationMinutes: 30,
    servings: 1,
    notes: null,
    status: "planned",
    mealId: MEAL_ID,
    mealVersionId: VERSION_ID,
    versionNumber: 1,
    latestVersionNumber: 1,
    newerVersionAvailable: false,
    title: "Porridge",
    version: 1,
    createdAt: NOW,
    updatedAt: NOW,
    everyone: false,
    assignees: [],
  };

  it("lists the plans of a range and parses them", async () => {
    const { food, transport } = foodWith({
      plans: [
        {
          date: "2026-03-01",
          scope: "personal",
          canEdit: true,
          notes: null,
          version: 1,
          items: [item],
        },
      ],
    });

    const list = await food.listMealPlans({ from: "2026-03-01", to: "2026-03-07" });

    expect(list.plans[0]?.items[0]?.title).toBe("Porridge");
    expect(String(transport.mock.calls[0][0])).toBe(
      `${BASE_URL}/food/meal-plans?from=2026-03-01&to=2026-03-07`,
    );
  });

  it("adds an item to the plan of a date", async () => {
    const { food, transport } = foodWith(item, 201);

    const created = await food.addMealPlanItem("2026-03-01", {
      mealId: MEAL_ID,
      foodType: "breakfast",
    });

    expect(created.id).toBe(ITEM_ID);
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/food/meal-plans/2026-03-01/items`);
    expect(init?.method).toBe("POST");
  });

  it("lists the plans of a scope", async () => {
    const { food, transport } = foodWith({ plans: [] });

    await food.listMealPlans({ from: "2026-03-01", to: "2026-03-07", scope: "family" });

    expect(String(transport.mock.calls[0][0])).toBe(
      `${BASE_URL}/food/meal-plans?from=2026-03-01&to=2026-03-07&scope=family`,
    );
  });

  it("replaces the assignees of an item", async () => {
    const { food, transport } = foodWith(item);

    await food.setMealPlanItemAssignees("2026-03-01", ITEM_ID, {
      version: 1,
      assignees: [{ userId: CREATOR_ID, servings: 2 }],
    });

    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/food/meal-plans/2026-03-01/items/${ITEM_ID}/assignees`);
    expect(init?.method).toBe("PUT");
    expect(JSON.parse(String(init?.body))).toEqual({
      version: 1,
      assignees: [{ userId: CREATOR_ID, servings: 2 }],
    });
  });

  it("lists who can edit or only view the family plan", async () => {
    const member = { userId: CREATOR_ID, displayName: "Sam", access: "view" };
    const { food, transport } = foodWith({ members: [member] });

    const list = await food.listMealPlanAccess();

    expect(list.members).toEqual([member]);
    expect(String(transport.mock.calls[0][0])).toBe(`${BASE_URL}/food/meal-plan-access`);
  });

  it("sets the access of a member", async () => {
    const member = { userId: CREATOR_ID, displayName: null, access: "view" };
    const { food, transport } = foodWith(member);

    await expect(food.setMealPlanAccess(CREATOR_ID, { access: "view" })).resolves.toEqual(member);

    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/food/meal-plan-access/${CREATOR_ID}`);
    expect(init?.method).toBe("PUT");
  });

  it("removes an item", async () => {
    const { food, transport } = foodWith(undefined, 204);

    await food.removeMealPlanItem("2026-03-01", ITEM_ID);

    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/food/meal-plans/2026-03-01/items/${ITEM_ID}`);
    expect(init?.method).toBe("DELETE");
  });
});

describe("createFoodClient searchMeals", () => {
  it("sends the title search and limit and parses the meals", async () => {
    const { food, transport } = foodWith({ meals: [], nextCursor: null });

    await food.searchMeals({ q: "porridge", limit: 50 });

    expect(String(transport.mock.calls[0][0])).toBe(`${BASE_URL}/food/meals?q=porridge&limit=50`);
  });

  it("sends every filter, repeating list values, and the cursor", async () => {
    const { food, transport } = foodWith({ meals: [], nextCursor: null });

    await food.searchMeals({
      type: ["pasta", "soups"],
      diet: ["vegan"],
      excludeAllergen: ["gluten", "milk"],
      maxPrepMinutes: 30,
      cursor: "next-1",
    });

    expect(String(transport.mock.calls[0][0])).toBe(
      `${BASE_URL}/food/meals?type=pasta&type=soups&diet=vegan&excludeAllergen=gluten&excludeAllergen=milk&maxPrepMinutes=30&limit=25&cursor=next-1`,
    );
  });
});

describe("createFoodClient listMealTypes", () => {
  it("reads the meal types", async () => {
    const types = [{ code: "soups", name: "Soups" }];
    const { food, transport } = foodWith(types);

    await expect(food.listMealTypes()).resolves.toEqual(types);
    expect(String(transport.mock.calls[0][0])).toBe(`${BASE_URL}/food/meal-types`);
  });
});

describe("createFoodClient getMealVersion", () => {
  it("reads one version of a meal", async () => {
    const MEAL_ID = "9a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
    const version = {
      mealId: MEAL_ID,
      versionNumber: 2,
      title: "Bread",
      description: null,
      servings: 2,
      prepMinutes: null,
      cookMinutes: null,
      difficulty: null,
      coverFileId: null,
      ingredients: [],
      steps: [
        {
          instruction: "Proof",
          durationMinutes: null,
          prepLeadTimeMinutes: 120,
          prepLabel: "Proof dough",
        },
      ],
      images: [],
      translations: {},
      createdAt: NOW,
    };
    const { food, transport } = foodWith(version);

    const read = await food.getMealVersion(MEAL_ID, 2);

    expect(read.steps[0]?.prepLabel).toBe("Proof dough");
    expect(String(transport.mock.calls[0][0])).toBe(`${BASE_URL}/food/meals/${MEAL_ID}/versions/2`);
  });
});

describe("createFoodClient getMemberNutrition", () => {
  const nutrition = {
    member: CREATOR_ID,
    days: [{ date: "2026-03-02", nutrients: [], meals: [] }],
    totals: [],
    daysWithMeals: 0,
    mealCount: 0,
    partialMeals: [],
    allergenCodes: [],
    dietTypes: [],
  };

  it("asks for the member and the range and parses the totals", async () => {
    const { food, transport } = foodWith(nutrition);

    const result = await food.getMemberNutrition({
      member: CREATOR_ID,
      from: "2026-03-02",
      to: "2026-03-02",
    });

    expect(result.days).toHaveLength(1);
    expect(String(transport.mock.calls[0]?.[0])).toBe(
      `${BASE_URL}/food/nutrition?member=${CREATOR_ID}&from=2026-03-02&to=2026-03-02`,
    );
  });

  it("refuses totals that do not match the schema", async () => {
    const { food } = foodWith({ ...nutrition, mealCount: -1 });

    await expect(
      food.getMemberNutrition({ member: CREATOR_ID, from: "2026-03-02", to: "2026-03-02" }),
    ).rejects.toThrow();
  });
});
