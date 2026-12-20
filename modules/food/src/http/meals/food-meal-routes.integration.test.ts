// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";

describe("food meal routes", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let app: FastifyInstance;
  let ingredientId: string;
  const owner = randomUUID();
  const other = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    app = await createFoodTestApp(db);
    ingredientId = await createTestIngredient(db);
  });

  afterEach(async () => {
    await app.close();
  });

  const content = (overrides: Record<string, unknown> = {}) => ({
    title: "Porridge",
    description: "Warm oats",
    servings: 2,
    prepMinutes: 5,
    difficulty: "easy",
    ingredients: [{ ingredientId, quantity: 50, note: "rolled" }],
    translations: { pl: { title: "Owsianka" } },
    ...overrides,
  });

  const call = (
    method: "GET" | "POST",
    url: string,
    userId: string | null = owner,
    payload?: unknown,
    language?: string,
  ) =>
    app.inject({
      method,
      url,
      headers: {
        ...(userId === null ? {} : { "x-user-id": userId }),
        ...(language === undefined ? {} : { "accept-language": language }),
      },
      ...(payload === undefined ? {} : { payload: payload as object }),
    });

  const createMeal = async (overrides: Record<string, unknown> = {}) =>
    (await call("POST", "/food/meals", owner, content(overrides))).json();

  describe("POST /food/meals", () => {
    it("creates a meal owned by the caller at version 1", async () => {
      const response = await call("POST", "/food/meals", owner, content());

      expect(response.statusCode).toBe(201);
      expect(response.json()).toMatchObject({
        createdBy: owner,
        forkedFrom: null,
        archivedAt: null,
        currentVersionNumber: 1,
        version: 1,
        currentVersion: {
          versionNumber: 1,
          title: "Porridge",
          description: "Warm oats",
          servings: 2,
          prepMinutes: 5,
          cookMinutes: null,
          difficulty: "easy",
          ingredients: [{ ingredientId, quantity: 50, note: "rolled", optional: false }],
          translations: { pl: { title: "Owsianka" } },
        },
      });
    });

    it("follows Accept-Language for the title", async () => {
      const response = await call("POST", "/food/meals", owner, content(), "pl");

      expect(response.json().currentVersion.title).toBe("Owsianka");
    });

    it.each([
      ["no ingredients", { ingredients: [] }],
      ["an empty title", { title: " " }],
      ["zero servings", { servings: 0 }],
      ["an unknown difficulty", { difficulty: "impossible" }],
      ["a zero quantity", { ingredients: [{ ingredientId: randomUUID(), quantity: 0 }] }],
      ["an extra field", { createdBy: owner }],
    ])("refuses %s", async (_label, overrides) => {
      const response = await call("POST", "/food/meals", owner, content(overrides));

      expect(response.statusCode).toBe(400);
      expect(response.json().code).toBe("VALIDATION_FAILED");
    });

    it("refuses an unknown ingredient and writes no event for it", async () => {
      await db.admin.query("TRUNCATE outbox.event");

      const response = await call(
        "POST",
        "/food/meals",
        owner,
        content({ ingredients: [{ ingredientId: randomUUID(), quantity: 1 }] }),
      );

      expect(response.statusCode).toBe(400);
      expect(response.json().code).toBe("VALIDATION_FAILED");
      expect((await db.admin.query("SELECT 1 FROM outbox.event")).rowCount).toBe(0);
    });

    it("refuses a request without a session", async () => {
      const response = await call("POST", "/food/meals", null, content());

      expect(response.statusCode).toBe(401);
      expect(response.json().code).toBe("UNAUTHENTICATED");
    });
  });

  describe("steps and images", () => {
    const steps = [
      { instruction: "Stir the oats", durationMinutes: 5 },
      {
        instruction: "Prepare the marinade",
        prepLeadTimeMinutes: 720,
        prepLabel: "Marinate salmon",
      },
    ];
    const images = [
      { fileId: "0b6f1d1e-3b0a-4c43-9d57-6f6a8d1c1a01", caption: "Finished bowl" },
      { fileId: "7c2e5a90-52c4-4f0e-8a3b-1d9e4b7f2a02" },
    ];

    it("returns the steps and images in the order sent, with nulls for absent fields", async () => {
      const meal = await createMeal({ steps, images });

      const version = await call("GET", `/food/meals/${meal.id}/versions/1`, other);

      expect(version.json()).toMatchObject({
        steps: [
          {
            instruction: "Stir the oats",
            durationMinutes: 5,
            prepLeadTimeMinutes: null,
            prepLabel: null,
          },
          {
            instruction: "Prepare the marinade",
            durationMinutes: null,
            prepLeadTimeMinutes: 720,
            prepLabel: "Marinate salmon",
          },
        ],
        images: [
          { fileId: images[0]?.fileId, caption: "Finished bowl" },
          { fileId: images[1]?.fileId, caption: null },
        ],
      });
    });

    it("answers empty lists when no steps or images are sent", async () => {
      const meal = await createMeal();

      expect(meal.currentVersion).toMatchObject({ steps: [], images: [] });
    });

    it("refuses a step with a lead time but no label, naming the label", async () => {
      const response = await call(
        "POST",
        "/food/meals",
        owner,
        content({ steps: [{ instruction: "Soak", prepLeadTimeMinutes: 60 }] }),
      );

      expect(response.statusCode).toBe(400);
      expect(response.json().code).toBe("VALIDATION_FAILED");
      expect(JSON.stringify(response.json())).toContain("prepLabel");
    });

    it("refuses a step with a label but no lead time", async () => {
      const response = await call(
        "POST",
        "/food/meals",
        owner,
        content({ steps: [{ instruction: "Soak", prepLabel: "Soak oats" }] }),
      );

      expect(response.statusCode).toBe(400);
      expect(response.json().code).toBe("VALIDATION_FAILED");
    });

    it("accepts steps and images when publishing a version and when forking it", async () => {
      const meal = await createMeal();

      const published = await call("POST", `/food/meals/${meal.id}/versions`, owner, {
        ...content({ steps, images }),
        basedOnVersion: 1,
      });
      const fork = await call("POST", `/food/meals/${meal.id}/versions/2/fork`, other);

      expect(published.statusCode).toBe(201);
      expect(published.json().steps).toHaveLength(2);
      expect(fork.json().currentVersion.steps).toEqual(published.json().steps);
      expect(fork.json().currentVersion.images).toEqual(published.json().images);
    });
  });

  describe("GET /food/meals/:id and GET /food/meals/:id/versions/:v", () => {
    it("shows the meal and any version to another person", async () => {
      const meal = await createMeal();
      await call("POST", `/food/meals/${meal.id}/versions`, owner, {
        ...content({ title: "Creamy porridge" }),
        basedOnVersion: 1,
      });

      const current = await call("GET", `/food/meals/${meal.id}`, other);
      const first = await call("GET", `/food/meals/${meal.id}/versions/1`, other);

      expect(current.json()).toMatchObject({
        currentVersionNumber: 2,
        currentVersion: { title: "Creamy porridge" },
      });
      expect(first.statusCode).toBe(200);
      expect(first.json()).toMatchObject({ mealId: meal.id, versionNumber: 1, title: "Porridge" });
    });

    it("answers 404 for an unknown meal or version", async () => {
      const meal = await createMeal();

      for (const url of [
        `/food/meals/${randomUUID()}`,
        `/food/meals/${meal.id}/versions/2`,
        `/food/meals/${randomUUID()}/versions/1`,
      ]) {
        const response = await call("GET", url, other);

        expect(response.statusCode).toBe(404);
        expect(response.json().code).toBe("NOT_FOUND");
      }
    });

    it("answers 400 for a malformed id or version", async () => {
      const meal = await createMeal();

      for (const url of ["/food/meals/not-a-uuid", `/food/meals/${meal.id}/versions/0`]) {
        const response = await call("GET", url, other);

        expect(response.statusCode).toBe(400);
        expect(response.json().code).toBe("VALIDATION_FAILED");
      }
    });

    it("refuses a request without a session", async () => {
      const meal = await createMeal();

      expect((await call("GET", `/food/meals/${meal.id}`, null)).statusCode).toBe(401);
    });
  });

  describe("GET /food/meals", () => {
    it("lists meals by title, searches by part of a title and hides archived ones", async () => {
      await createMeal({ title: "Blueberry porridge" });
      const pancakes = await createMeal({ title: "Pancakes" });
      await call("POST", `/food/meals/${pancakes.id}/archive`, owner);

      const all = (await call("GET", "/food/meals", other)).json();
      const found = (await call("GET", "/food/meals?q=berry", other)).json();
      const withArchived = (await call("GET", "/food/meals?includeArchived=true", other)).json();

      expect(
        all.meals.map((meal: { currentVersion: { title: string } }) => meal.currentVersion.title),
      ).toEqual(["Blueberry porridge"]);
      expect(found.meals).toHaveLength(1);
      expect(withArchived.meals).toHaveLength(2);
      expect(all.nextCursor).toBeNull();
    });

    it("pages with a cursor", async () => {
      await createMeal({ title: "Apple pie" });
      await createMeal({ title: "Muffins" });

      const first = (await call("GET", "/food/meals?limit=1", other)).json();
      const second = (
        await call("GET", `/food/meals?limit=1&cursor=${first.nextCursor}`, other)
      ).json();

      expect(first.meals[0].currentVersion.title).toBe("Apple pie");
      expect(second.meals[0].currentVersion.title).toBe("Muffins");
    });

    it.each(["limit=0", "includeArchived=yes", "cursor=garbage"])("refuses %s", async (query) => {
      const response = await call("GET", `/food/meals?${query}`, other);

      expect(response.statusCode).toBe(400);
      expect(response.json().code).toBe("VALIDATION_FAILED");
    });
  });

  describe("POST /food/meals/:id/versions", () => {
    it("lets the owner publish the next version", async () => {
      const meal = await createMeal();

      const response = await call("POST", `/food/meals/${meal.id}/versions`, owner, {
        ...content({ title: "Creamy porridge", translations: undefined }),
        basedOnVersion: 1,
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toMatchObject({
        mealId: meal.id,
        versionNumber: 2,
        title: "Creamy porridge",
        translations: {},
      });
    });

    it("refuses another person with FORBIDDEN", async () => {
      const meal = await createMeal();

      const response = await call("POST", `/food/meals/${meal.id}/versions`, other, {
        ...content(),
        basedOnVersion: 1,
      });

      expect(response.statusCode).toBe(403);
      expect(response.json().code).toBe("FORBIDDEN");
    });

    it("refuses a stale version with VERSION_CONFLICT and the current version", async () => {
      const meal = await createMeal();
      await call("POST", `/food/meals/${meal.id}/versions`, owner, {
        ...content(),
        basedOnVersion: 1,
      });

      const response = await call("POST", `/food/meals/${meal.id}/versions`, owner, {
        ...content(),
        basedOnVersion: 1,
      });

      expect(response.statusCode).toBe(409);
      expect(response.json()).toMatchObject({ code: "VERSION_CONFLICT", currentVersion: 2 });
    });

    it("refuses an archived meal with CONFLICT", async () => {
      const meal = await createMeal();
      await call("POST", `/food/meals/${meal.id}/archive`, owner);

      const response = await call("POST", `/food/meals/${meal.id}/versions`, owner, {
        ...content(),
        basedOnVersion: 1,
      });

      expect(response.statusCode).toBe(409);
      expect(response.json().code).toBe("CONFLICT");
    });

    it("refuses a body without basedOnVersion, an unknown meal and an unknown ingredient", async () => {
      const meal = await createMeal();

      const withoutBase = await call("POST", `/food/meals/${meal.id}/versions`, owner, content());
      const unknownMeal = await call("POST", `/food/meals/${randomUUID()}/versions`, owner, {
        ...content(),
        basedOnVersion: 1,
      });
      const unknownIngredient = await call("POST", `/food/meals/${meal.id}/versions`, owner, {
        ...content({ ingredients: [{ ingredientId: randomUUID(), quantity: 1 }] }),
        basedOnVersion: 1,
      });

      expect(withoutBase.statusCode).toBe(400);
      expect(unknownMeal.statusCode).toBe(404);
      expect(unknownIngredient.statusCode).toBe(400);
      expect(unknownIngredient.json().code).toBe("VALIDATION_FAILED");
    });
  });

  describe("POST /food/meals/:id/versions/:v/fork", () => {
    it("creates a new meal owned by the forker", async () => {
      const meal = await createMeal();

      const response = await call("POST", `/food/meals/${meal.id}/versions/1/fork`, other);

      expect(response.statusCode).toBe(201);
      expect(response.json()).toMatchObject({
        createdBy: other,
        forkedFrom: { mealId: meal.id, versionNumber: 1 },
        currentVersionNumber: 1,
        currentVersion: { title: "Porridge" },
      });
      expect(response.json().id).not.toBe(meal.id);
    });

    it("lets the owner fork an archived meal", async () => {
      const meal = await createMeal();
      await call("POST", `/food/meals/${meal.id}/archive`, owner);

      const response = await call("POST", `/food/meals/${meal.id}/versions/1/fork`, owner);

      expect(response.statusCode).toBe(201);
      expect(response.json().archivedAt).toBeNull();
    });

    it("answers 404 for an unknown version and 401 without a session", async () => {
      const meal = await createMeal();

      expect((await call("POST", `/food/meals/${meal.id}/versions/9/fork`, other)).statusCode).toBe(
        404,
      );
      expect((await call("POST", `/food/meals/${meal.id}/versions/1/fork`, null)).statusCode).toBe(
        401,
      );
    });
  });

  describe("POST /food/meals/:id/archive", () => {
    it("archives the meal and is idempotent", async () => {
      const meal = await createMeal();

      const first = await call("POST", `/food/meals/${meal.id}/archive`, owner);
      const second = await call("POST", `/food/meals/${meal.id}/archive`, owner);

      expect(first.statusCode).toBe(200);
      expect(first.json().archivedAt).not.toBeNull();
      expect(second.json()).toEqual(first.json());
    });

    it("refuses another person and an unknown meal", async () => {
      const meal = await createMeal();

      const forbidden = await call("POST", `/food/meals/${meal.id}/archive`, other);
      const missing = await call("POST", `/food/meals/${randomUUID()}/archive`, owner);

      expect(forbidden.statusCode).toBe(403);
      expect(forbidden.json().code).toBe("FORBIDDEN");
      expect(missing.statusCode).toBe(404);
    });
  });
});
