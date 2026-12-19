// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { archiveFoodIngredient } from "../../application/ingredients/archive-food-ingredient.js";
import { createFoodIngredient } from "../../application/ingredients/create-food-ingredient.js";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { NewIngredient } from "../../types.js";

const ingredient = (overrides: Partial<NewIngredient>): NewIngredient => ({
  name: "Oats",
  categoryCode: "grains",
  unit: "g",
  nutrients: [],
  allergenCodes: [],
  dietTypeCodes: [],
  translations: {},
  ...overrides,
});

describe("GET /food/ingredients", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let app: FastifyInstance;
  const creator = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    app = await createFoodTestApp(db);
  });

  afterEach(async () => {
    await app.close();
  });

  const seed = (overrides: Partial<NewIngredient>) =>
    createFoodIngredient(db.db, creator, ingredient(overrides));

  const search = (query: string, language?: string) =>
    app.inject({
      method: "GET",
      url: `/food/ingredients${query}`,
      headers: {
        "x-user-id": randomUUID(),
        ...(language === undefined ? {} : { "accept-language": language }),
      },
    });

  const namesOf = (response: { json(): { ingredients: { name: string }[] } }) =>
    response.json().ingredients.map((found) => found.name);

  it("sorts by name ignoring case", async () => {
    await seed({ name: "banana" });
    await seed({ name: "Apple" });
    await seed({ name: "cherry" });

    expect(namesOf(await search(""))).toEqual(["Apple", "banana", "cherry"]);
  });

  it("finds a name ignoring case and part of a word", async () => {
    await seed({ name: "Rolled Oats" });
    await seed({ name: "Rice" });

    expect(namesOf(await search("?q=OAT"))).toEqual(["Rolled Oats"]);
  });

  it("finds an ingredient by its translated name", async () => {
    await seed({ name: "Oats", translations: { pl: "Płatki owsiane" } });
    await seed({ name: "Rice" });

    const response = await search("?q=owsiane", "pl");

    expect(namesOf(response)).toEqual(["Płatki owsiane"]);
  });

  it("treats a percent sign in the search text as a plain character", async () => {
    await seed({ name: "Oats" });

    expect(namesOf(await search("?q=%25"))).toEqual([]);
  });

  it("filters by category, allergen and diet type", async () => {
    await seed({
      name: "Oats",
      categoryCode: "grains",
      allergenCodes: ["gluten"],
      dietTypeCodes: ["vegan"],
    });
    await seed({ name: "Milk", categoryCode: "dairy", allergenCodes: ["milk"] });
    await seed({ name: "Apple", categoryCode: "fruit", dietTypeCodes: ["vegan"] });

    expect(namesOf(await search("?category=dairy"))).toEqual(["Milk"]);
    expect(namesOf(await search("?allergen=gluten"))).toEqual(["Oats"]);
    expect(namesOf(await search("?dietType=vegan"))).toEqual(["Apple", "Oats"]);
    expect(namesOf(await search("?dietType=vegan&category=fruit"))).toEqual(["Apple"]);
  });

  it("leaves archived ingredients out unless asked", async () => {
    await seed({ name: "Apple" });
    const old = await seed({ name: "Old oats" });
    await archiveFoodIngredient(db.db, creator, old.id);

    expect(namesOf(await search(""))).toEqual(["Apple"]);
    expect(namesOf(await search("?includeArchived=true"))).toEqual(["Apple", "Old oats"]);
  });

  it("pages through the results without gaps or repeats", async () => {
    for (const name of ["e", "b", "d", "a", "c"]) {
      await seed({ name });
    }

    const first = (await search("?limit=2")).json();
    const second = (await search(`?limit=2&cursor=${first.nextCursor}`)).json();
    const third = (await search(`?limit=2&cursor=${second.nextCursor}`)).json();

    expect(first.ingredients.map((found: { name: string }) => found.name)).toEqual(["a", "b"]);
    expect(second.ingredients.map((found: { name: string }) => found.name)).toEqual(["c", "d"]);
    expect(third.ingredients.map((found: { name: string }) => found.name)).toEqual(["e"]);
    expect(third.nextCursor).toBeNull();
  });

  it("keeps paging when two ingredients share a name", async () => {
    await seed({ name: "Oats" });
    await seed({ name: "Oats" });
    await seed({ name: "Oats" });

    const first = (await search("?limit=2")).json();
    const second = (await search(`?limit=2&cursor=${first.nextCursor}`)).json();

    const ids = [...first.ingredients, ...second.ingredients].map(
      (found: { id: string }) => found.id,
    );
    expect(new Set(ids).size).toBe(3);
  });

  it("refuses a cursor that is not valid, a limit above 100 and a repeated filter", async () => {
    expect((await search("?cursor=nonsense")).statusCode).toBe(400);
    expect((await search("?limit=101")).statusCode).toBe(400);
    expect((await search("?allergen=a&allergen=b")).statusCode).toBe(400);
  });

  it("refuses a request without a session", async () => {
    const response = await app.inject({ method: "GET", url: "/food/ingredients" });

    expect(response.statusCode).toBe(401);
  });
});
