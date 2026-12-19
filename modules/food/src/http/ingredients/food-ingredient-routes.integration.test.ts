// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";

const oats = {
  name: "Oats",
  categoryCode: "grains",
  unit: "g",
  nutrients: [{ code: "protein", amount: 13.5 }],
  allergenCodes: ["gluten"],
  dietTypeCodes: ["vegan"],
  translations: { pl: "Płatki owsiane" },
};

describe("food ingredient routes", { timeout: 60_000 }, () => {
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

  const create = (payload: unknown, userId: string | null = creator) =>
    app.inject({
      method: "POST",
      url: "/food/ingredients",
      headers: userId === null ? {} : { "x-user-id": userId },
      payload: payload as object,
    });

  const get = (id: string, headers: Record<string, string> = { "x-user-id": randomUUID() }) =>
    app.inject({ method: "GET", url: `/food/ingredients/${id}`, headers });

  describe("POST /food/ingredients", () => {
    it("creates an ingredient owned by the caller", async () => {
      const response = await create(oats);

      expect(response.statusCode).toBe(201);
      expect(response.json()).toMatchObject({
        name: "Oats",
        categoryCode: "grains",
        unit: "g",
        nutrients: [{ code: "protein", amount: 13.5 }],
        allergenCodes: ["gluten"],
        dietTypeCodes: ["vegan"],
        translations: { pl: "Płatki owsiane" },
        createdBy: creator,
        archivedAt: null,
        version: 1,
      });
    });

    it("leaves a nutrient out of the response when it was not sent", async () => {
      const response = await create({ name: "Water", categoryCode: "fruit", unit: "ml" });

      expect(response.statusCode).toBe(201);
      expect(response.json().nutrients).toEqual([]);
    });

    it("keeps zero when the client sends zero", async () => {
      const response = await create({ ...oats, nutrients: [{ code: "sugars", amount: 0 }] });

      expect(response.json().nutrients).toEqual([{ code: "sugars", amount: 0 }]);
    });

    it.each([
      ["an unknown category", { ...oats, categoryCode: "unobtainium" }],
      ["an unknown nutrient", { ...oats, nutrients: [{ code: "unobtainium", amount: 1 }] }],
      ["an unknown allergen", { ...oats, allergenCodes: ["unobtainium"] }],
      ["an unknown diet type", { ...oats, dietTypeCodes: ["unobtainium"] }],
      ["a negative amount", { ...oats, nutrients: [{ code: "protein", amount: -1 }] }],
      ["an unknown unit", { ...oats, unit: "cup" }],
      ["an empty name", { ...oats, name: " " }],
    ])("refuses %s", async (_label, body) => {
      const response = await create(body);

      expect(response.statusCode).toBe(400);
      expect(response.json().code).toBe("VALIDATION_FAILED");
    });

    it("writes no event for a refused request", async () => {
      await create({ ...oats, categoryCode: "unobtainium" });

      const events = await db.admin.query("SELECT 1 FROM outbox.event");
      expect(events.rowCount).toBe(0);
    });

    it("refuses a request without a session", async () => {
      const response = await create(oats, null);

      expect(response.statusCode).toBe(401);
      expect(response.json().code).toBe("UNAUTHENTICATED");
    });
  });

  const patch = (id: string, payload: unknown, userId: string | null = creator) =>
    app.inject({
      method: "PATCH",
      url: `/food/ingredients/${id}`,
      headers: userId === null ? {} : { "x-user-id": userId },
      payload: payload as object,
    });

  const archive = (id: string, userId: string | null = creator) =>
    app.inject({
      method: "POST",
      url: `/food/ingredients/${id}/archive`,
      headers: userId === null ? {} : { "x-user-id": userId },
    });

  describe("PATCH /food/ingredients/:id", () => {
    it("lets the creator rename it and replace the nutrients", async () => {
      const created = (await create(oats)).json();

      const response = await patch(created.id, {
        version: 1,
        name: "Rolled oats",
        nutrients: [{ code: "fat", amount: 7 }],
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        name: "Rolled oats",
        nutrients: [{ code: "fat", amount: 7 }],
        version: 2,
      });
    });

    it("refuses another person with FORBIDDEN", async () => {
      const created = (await create(oats)).json();

      const response = await patch(created.id, { version: 1, name: "Mine" }, randomUUID());

      expect(response.statusCode).toBe(403);
      expect(response.json().code).toBe("FORBIDDEN");
    });

    it("refuses a stale version with VERSION_CONFLICT", async () => {
      const created = (await create(oats)).json();
      await patch(created.id, { version: 1, name: "Rolled oats" });

      const response = await patch(created.id, { version: 1, name: "Again" });

      expect(response.statusCode).toBe(409);
      expect(response.json()).toMatchObject({ code: "VERSION_CONFLICT", currentVersion: 2 });
    });

    it("refuses an archived ingredient with CONFLICT", async () => {
      const created = (await create(oats)).json();
      await archive(created.id);

      const response = await patch(created.id, { version: 2, name: "Late" });

      expect(response.statusCode).toBe(409);
      expect(response.json().code).toBe("CONFLICT");
    });

    it.each([
      ["a unit change", { version: 1, unit: "ml" }],
      ["a missing version", { name: "Oats" }],
      ["an unknown allergen", { version: 1, allergenCodes: ["unobtainium"] }],
    ])("refuses %s", async (_label, body) => {
      const created = (await create(oats)).json();

      const response = await patch(created.id, body);

      expect(response.statusCode).toBe(400);
      expect(response.json().code).toBe("VALIDATION_FAILED");
    });

    it("answers 404 for an unknown id and 401 without a session", async () => {
      expect((await patch(randomUUID(), { version: 1 })).statusCode).toBe(404);
      expect((await patch(randomUUID(), { version: 1 }, null)).statusCode).toBe(401);
    });
  });

  describe("POST /food/ingredients/:id/archive", () => {
    it("archives for the creator and keeps it readable by others", async () => {
      const created = (await create(oats)).json();

      const response = await archive(created.id);

      expect(response.statusCode).toBe(200);
      expect(response.json().archivedAt).not.toBeNull();
      expect((await get(created.id)).json().archivedAt).toBe(response.json().archivedAt);
    });

    it("is idempotent", async () => {
      const created = (await create(oats)).json();
      const first = (await archive(created.id)).json();

      const second = await archive(created.id);

      expect(second.statusCode).toBe(200);
      expect(second.json()).toEqual(first);
    });

    it("refuses another person with FORBIDDEN", async () => {
      const created = (await create(oats)).json();

      const response = await archive(created.id, randomUUID());

      expect(response.statusCode).toBe(403);
      expect(response.json().code).toBe("FORBIDDEN");
    });

    it("answers 404 for an unknown id and 401 without a session", async () => {
      expect((await archive(randomUUID())).statusCode).toBe(404);
      expect((await archive(randomUUID(), null)).statusCode).toBe(401);
    });
  });

  describe("GET /food/ingredients/:id", () => {
    it("shows an ingredient to another signed-in person", async () => {
      const created = (await create(oats)).json();

      const response = await get(created.id);

      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual(created);
    });

    it("uses the translated name for Accept-Language pl and falls back to the own name", async () => {
      const created = (await create(oats)).json();
      const withoutTranslation = (await create({ ...oats, name: "Rice", translations: {} })).json();
      const headers = { "x-user-id": randomUUID(), "accept-language": "pl-PL,pl;q=0.9" };

      expect((await get(created.id, headers)).json().name).toBe("Płatki owsiane");
      expect((await get(withoutTranslation.id, headers)).json().name).toBe("Rice");
    });

    it("keeps an archived ingredient readable", async () => {
      const created = (await create(oats)).json();
      await db.admin.query("UPDATE food.ingredient SET archived_at = now() WHERE id = $1", [
        created.id,
      ]);

      const response = await get(created.id);

      expect(response.statusCode).toBe(200);
      expect(response.json().archivedAt).not.toBeNull();
    });

    it("answers 404 for an unknown id and 400 for a malformed one", async () => {
      expect((await get(randomUUID())).statusCode).toBe(404);
      expect((await get("not-a-uuid")).statusCode).toBe(400);
    });

    it("refuses a request without a session", async () => {
      const response = await get(randomUUID(), {});

      expect(response.statusCode).toBe(401);
    });
  });
});
