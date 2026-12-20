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
