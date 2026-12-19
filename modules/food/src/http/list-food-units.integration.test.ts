// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../test/create-food-test-app.js";
import { startFoodTestDatabase } from "../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../test/types.js";

describe("GET /food/units", { timeout: 60_000 }, () => {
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

  it("returns the seeded units to a signed-in user", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/food/units",
      headers: { "x-user-id": randomUUID() },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().units).toEqual([
      { code: "g", kind: "mass" },
      { code: "ml", kind: "volume" },
      { code: "piece", kind: "count" },
    ]);
  });

  it("refuses a request without a session", async () => {
    const response = await app.inject({ method: "GET", url: "/food/units" });

    expect(response.statusCode).toBe(401);
    expect(response.json().code).toBe("UNAUTHENTICATED");
  });
});
