// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";

describe("food meal type routes", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let app: FastifyInstance;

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

  it("GET /food/meal-types returns a bare list in the requested language", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/food/meal-types",
      headers: { "x-user-id": randomUUID(), "accept-language": "pl" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toContainEqual({ code: "soups", name: "Zupy" });
    expect(response.json()).toHaveLength(7);
  });

  it("GET /food/meal-types refuses a request without a session", async () => {
    const response = await app.inject({ method: "GET", url: "/food/meal-types" });

    expect(response.statusCode).toBe(401);
  });

  it("POST /food/meal-types creates a type for any signed-in user", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/food/meal-types",
      headers: { "x-user-id": randomUUID() },
      payload: { name: "Tapas" },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({ code: "tapas", name: "Tapas" });
  });

  it("POST /food/meal-types gives 400 for a name with no letters or digits", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/food/meal-types",
      headers: { "x-user-id": randomUUID() },
      payload: { name: "!!!" },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().code).toBe("VALIDATION_FAILED");
  });

  it("POST /food/meal-types gives 409 for a name that already exists", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/food/meal-types",
      headers: { "x-user-id": randomUUID() },
      payload: { name: "Pasta" },
    });

    expect(response.statusCode).toBe(409);
    expect(response.json().code).toBe("CONFLICT");
  });
});
