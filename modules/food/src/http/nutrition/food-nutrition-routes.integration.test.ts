// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { foodMemberNutritionSchema } from "@offgrid/contracts";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";

describe("food member nutrition routes", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let app: FastifyInstance;
  let porridgeId: string;
  let honeyPorridgeId: string;
  let familyId: string;
  const admin = randomUUID();
  const member = randomUUID();
  const outsider = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  const call = (
    method: "GET" | "POST" | "PATCH" | "PUT",
    url: string,
    userId: string,
    payload?: unknown,
    family: string | null = familyId,
  ) =>
    app.inject({
      method,
      url,
      headers: {
        "x-user-id": userId,
        ...(family === null ? {} : { "x-family-id": family }),
      },
      ...(payload === undefined ? {} : { payload: payload as object }),
    });

  const createdId = async (url: string, payload: object): Promise<string> =>
    ((await call("POST", url, admin, payload)).json() as { id: string }).id;

  beforeEach(async () => {
    await db.reset();
    app = await createFoodTestApp(db);
    familyId = randomUUID();
    await seedFamilyMember(db, { familyId, userId: admin, displayName: "Anna", isAdmin: true });
    await seedFamilyMember(db, { familyId, userId: member, displayName: "Ben" });
    const oats = await createdId("/food/ingredients", {
      name: "Oats",
      categoryCode: "grains",
      unit: "g",
      nutrients: [{ code: "energy", amount: 350 }],
      allergenCodes: ["gluten"],
      dietTypeCodes: ["vegan"],
    });
    const honey = await createdId("/food/ingredients", {
      name: "Honey",
      categoryCode: "grains",
      unit: "g",
    });
    porridgeId = await createdId("/food/meals", {
      title: "Porridge",
      servings: 2,
      ingredients: [{ ingredientId: oats, quantity: 160 }],
    });
    honeyPorridgeId = await createdId("/food/meals", {
      title: "Honey porridge",
      servings: 1,
      ingredients: [
        { ingredientId: oats, quantity: 80 },
        { ingredientId: honey, quantity: 20 },
      ],
    });
  });

  afterEach(async () => {
    await app.close();
  });

  const plan = (date: string, extra: Record<string, unknown> = {}, userId = admin) =>
    call("POST", `/food/meal-plans/${date}/items`, userId, {
      scope: "family",
      mealId: porridgeId,
      foodType: "dinner",
      ...extra,
    });

  const nutritionOf = async (
    subject: string,
    viewer = admin,
    range = "from=2026-03-02&to=2026-03-08",
  ) => {
    const response = await call("GET", `/food/nutrition?member=${subject}&${range}`, viewer);
    expect(response.statusCode).toBe(200);
    return foodMemberNutritionSchema.parse(response.json());
  };

  const energyOf = (nutrition: Awaited<ReturnType<typeof nutritionOf>>) =>
    nutrition.totals.find((total) => total.code === "energy");

  it("gives two members with different servings different daily and weekly totals", async () => {
    await plan("2026-03-02", { assignees: [{ userId: admin }, { userId: member, servings: 2 }] });
    await plan("2026-03-05");

    const anna = await nutritionOf(admin);
    const ben = await nutritionOf(member);

    expect(anna.days).toHaveLength(7);
    expect(anna.days[0]?.nutrients).toEqual([{ code: "energy", amount: 280, partial: false }]);
    expect(ben.days[0]?.nutrients).toEqual([{ code: "energy", amount: 560, partial: false }]);
    expect(energyOf(anna)?.amount).toBe(560);
    expect(energyOf(ben)?.amount).toBe(840);
    expect(ben).toMatchObject({
      member,
      daysWithMeals: 2,
      mealCount: 2,
      partialMeals: [
        { date: "2026-03-02", title: "Porridge" },
        { date: "2026-03-05", title: "Porridge" },
      ],
      allergenCodes: ["gluten"],
      dietTypes: [{ code: "vegan", mealCount: 2 }],
    });
    expect(ben.days[0]?.meals).toMatchObject([
      { title: "Porridge", servings: 2, energy: { amount: 560, partial: false } },
    ]);
  });

  it("marks a total partial and names the meal with the missing value", async () => {
    await plan("2026-03-02", { mealId: honeyPorridgeId });

    const anna = await nutritionOf(admin);

    expect(energyOf(anna)).toEqual({ code: "energy", amount: 280, partial: true });
    expect(anna.partialMeals).toEqual([{ date: "2026-03-02", title: "Honey porridge" }]);
    expect(anna.dietTypes).toEqual([]);
  });

  it("leaves out skipped meals and meals the member does not eat", async () => {
    await plan("2026-03-02", { assignees: [{ userId: member }] });
    const skipped = (await plan("2026-03-03")).json() as { id: string };
    await call("PATCH", `/food/meal-plans/2026-03-03/items/${skipped.id}`, admin, {
      version: 1,
      status: "skipped",
    });

    expect((await nutritionOf(admin)).mealCount).toBe(0);
    expect((await nutritionOf(member)).mealCount).toBe(1);
  });

  it("counts a personal meal only for its owner asking about themself", async () => {
    await plan("2026-03-02", { scope: "personal" });

    expect((await nutritionOf(admin)).mealCount).toBe(1);
    expect((await nutritionOf(admin, member)).mealCount).toBe(0);
  });

  it("lets a member who can only view read the totals", async () => {
    await plan("2026-03-02");
    await call("PUT", `/food/meal-plan-access/${member}`, admin, { access: "view" });

    expect((await nutritionOf(admin, member)).mealCount).toBe(1);
  });

  it("computes the nutrition of a version that has no cached value", async () => {
    await plan("2026-03-02");
    await db.admin.query("DELETE FROM food.meal_version_nutrition");

    expect(energyOf(await nutritionOf(admin))?.amount).toBe(280);
  });

  it("does not show a person outside the family, a departed member or no family", async () => {
    const url = (subject: string) =>
      `/food/nutrition?member=${subject}&from=2026-03-02&to=2026-03-02`;

    const unknown = await call("GET", url(outsider), admin);
    const withoutFamily = await call("GET", url(member), admin, undefined, null);
    await db.admin.query("UPDATE food.family_membership SET is_member = false WHERE user_id = $1", [
      member,
    ]);
    const departed = await call("GET", url(member), admin);

    expect([unknown, withoutFamily, departed].map((response) => response.statusCode)).toEqual([
      404, 404, 404,
    ]);
  });

  it("lets a person without a family read their own totals", async () => {
    await plan("2026-03-02", { scope: "personal" });

    const response = await call(
      "GET",
      `/food/nutrition?member=${admin}&from=2026-03-02&to=2026-03-02`,
      admin,
      undefined,
      null,
    );

    expect(response.json()).toMatchObject({ mealCount: 1 });
  });

  it("refuses a request without a member or with a range that is too long", async () => {
    const missing = await call("GET", "/food/nutrition?from=2026-03-02&to=2026-03-02", admin);
    const long = await call(
      "GET",
      `/food/nutrition?member=${admin}&from=2026-01-01&to=2026-03-04`,
      admin,
    );

    expect([missing.statusCode, long.statusCode]).toEqual([400, 400]);
  });
});
