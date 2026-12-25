// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";

describe("food family meal plan routes", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let app: FastifyInstance;
  let mealId: string;
  let familyId: string;
  const admin = randomUUID();
  const member = randomUUID();
  const outsider = randomUUID();
  const day = "/food/meal-plans/2026-03-01";

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    app = await createFoodTestApp(db);
    familyId = randomUUID();
    await seedFamilyMember(db, { familyId, userId: admin, displayName: "Anna", isAdmin: true });
    await seedFamilyMember(db, { familyId, userId: member, displayName: "Ben" });
    const ingredientId = await createTestIngredient(db);
    const meal = await call("POST", "/food/meals", admin, {
      title: "Porridge",
      servings: 2,
      ingredients: [{ ingredientId, quantity: 50 }],
    });
    mealId = (meal.json() as { id: string }).id;
  });

  afterEach(async () => {
    await app.close();
  });

  const call = (
    method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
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

  const addFamilyItem = (userId: string = admin, extra: Record<string, unknown> = {}) =>
    call("POST", `${day}/items`, userId, {
      scope: "family",
      mealId,
      foodType: "dinner",
      ...extra,
    });

  const plansOf = async (userId: string, scope = "family") =>
    (
      await call("GET", `/food/meal-plans?from=2026-03-01&to=2026-03-01&scope=${scope}`, userId)
    ).json() as {
      plans: { scope: string; canEdit: boolean; items: Record<string, unknown>[] }[];
    };

  const published = async () => {
    const { rows } = await db.admin.query<{
      type: string;
      user_id: string | null;
      family_id: string | null;
      source_version: number;
      payload: { assigneeUserIds: string[] };
    }>(
      `SELECT type, user_id, family_id, source_version::int, payload FROM outbox.event
        WHERE type LIKE 'meal-plan-item-%' ORDER BY sequence`,
    );
    return rows;
  };

  const restrictMember = () =>
    call("PUT", `/food/meal-plan-access/${member}`, admin, { access: "view" });

  it("shares a family plan with the other member and keeps a personal plan apart", async () => {
    await addFamilyItem();
    await call("POST", `${day}/items`, admin, { mealId, foodType: "lunch" });

    const all = await plansOf(admin, "all");
    const mine = await plansOf(admin, "mine");
    const family = await plansOf(member);

    expect(all.plans.map((plan) => plan.scope)).toEqual(["personal", "family"]);
    expect(mine.plans.map((plan) => plan.scope)).toEqual(["personal"]);
    expect(family.plans).toMatchObject([{ scope: "family", canEdit: true }]);
  });

  it("needs an active family for the family scope", async () => {
    const list = await call(
      "GET",
      "/food/meal-plans?from=2026-03-01&to=2026-03-01&scope=family",
      admin,
      undefined,
      null,
    );
    const add = await call(
      "POST",
      `${day}/items`,
      admin,
      { scope: "family", mealId, foodType: "lunch" },
      null,
    );

    expect([list.statusCode, add.statusCode]).toEqual([400, 400]);
  });

  it("is for everyone when nobody is named, and publishes a family event", async () => {
    const response = await addFamilyItem();

    expect(response.json()).toMatchObject({ everyone: true, assignees: [] });
    expect(await published()).toMatchObject([
      {
        type: "meal-plan-item-created-v3",
        user_id: null,
        family_id: familyId,
        source_version: 1,
        payload: { assigneeUserIds: [admin, member].sort() },
      },
    ]);
  });

  it("publishes the owner as the only assignee of a personal item", async () => {
    await call("POST", `${day}/items`, admin, { mealId, foodType: "lunch" });

    expect(await published()).toMatchObject([
      { user_id: admin, family_id: null, payload: { assigneeUserIds: [admin] } },
    ]);
  });

  it("names members with servings and replaces them with a higher source version", async () => {
    const item = (
      await addFamilyItem(admin, { assignees: [{ userId: member, servings: 0.5 }] })
    ).json() as { id: string; assignees: unknown };

    const replaced = await call("PUT", `${day}/items/${item.id}/assignees`, member, {
      version: 1,
      assignees: [{ userId: admin }],
    });

    expect(item.assignees).toEqual([{ userId: member, displayName: "Ben", servings: 0.5 }]);
    expect(replaced.json()).toMatchObject({
      version: 2,
      everyone: false,
      assignees: [{ userId: admin, displayName: "Anna", servings: null }],
    });
    expect((await published()).at(-1)).toMatchObject({
      type: "meal-plan-item-updated-v3",
      source_version: 2,
      payload: { assigneeUserIds: [admin] },
    });
  });

  it("refuses an assignee outside the family and assignees of a personal item", async () => {
    const unknown = await addFamilyItem(admin, { assignees: [{ userId: outsider }] });
    const personal = await call("POST", `${day}/items`, admin, { mealId, foodType: "lunch" });
    const onPersonal = await call(
      "PUT",
      `${day}/items/${(personal.json() as { id: string }).id}/assignees`,
      admin,
      { version: 1, assignees: [] },
    );

    expect(unknown.statusCode).toBe(400);
    expect(unknown.json()).toMatchObject({ code: "VALIDATION_FAILED" });
    expect(onPersonal.statusCode).toBe(400);
  });

  it("leaves a departed assignee out and does not turn the item into everyone", async () => {
    const item = (await addFamilyItem(admin, { assignees: [{ userId: member }] })).json() as {
      id: string;
    };
    await db.admin.query("UPDATE food.family_membership SET is_member = false WHERE user_id = $1", [
      member,
    ]);

    await call("PATCH", `${day}/items/${item.id}`, admin, { version: 1, servings: 3 });

    expect((await plansOf(admin)).plans[0]?.items[0]).toMatchObject({
      everyone: false,
      assignees: [],
    });
    expect((await published()).at(-1)?.payload.assigneeUserIds).toEqual([]);
  });

  it("lets a view-only member read the family plan and refuses every write", async () => {
    const item = (await addFamilyItem()).json() as { id: string };
    await restrictMember();

    const read = await plansOf(member);
    const writes = await Promise.all([
      addFamilyItem(member),
      call("PATCH", `${day}/items/${item.id}`, member, { version: 1, status: "cooked" }),
      call("POST", `${day}/items/${item.id}/move`, member, { version: 1, foodType: "lunch" }),
      call("PUT", `${day}/items/${item.id}/assignees`, member, { version: 1, assignees: [] }),
      call("DELETE", `${day}/items/${item.id}`, member),
      call("PATCH", day, member, { scope: "family", version: 1, notes: "Mine now" }),
    ]);

    expect(read.plans).toMatchObject([{ canEdit: false }]);
    expect(writes.map((response) => response.statusCode)).toEqual([403, 403, 403, 403, 403, 403]);
  });

  it("hides the family items from a person outside the family", async () => {
    const item = (await addFamilyItem()).json() as { id: string };

    const change = await call(
      "PATCH",
      `${day}/items/${item.id}`,
      outsider,
      { version: 1, status: "cooked" },
      null,
    );

    expect(change.statusCode).toBe(404);
  });

  it("publishes nothing when the change is rolled back", async () => {
    await addFamilyItem();
    const [created] = await published();
    await db.admin.query(
      "ALTER TABLE food.meal_plan_item_assignee ADD CONSTRAINT no_one CHECK (servings IS NULL)",
    );

    const failed = await addFamilyItem(admin, {
      assignees: [{ userId: member, servings: 2 }],
    });
    await db.admin.query("ALTER TABLE food.meal_plan_item_assignee DROP CONSTRAINT no_one");

    expect(failed.statusCode).toBe(500);
    expect(await published()).toEqual([created]);
  });

  it("lets only an admin set who can edit, for members of the family", async () => {
    const byMember = await call("PUT", `/food/meal-plan-access/${admin}`, member, {
      access: "view",
    });
    const unknown = await call("PUT", `/food/meal-plan-access/${outsider}`, admin, {
      access: "view",
    });
    await restrictMember();
    const list = await call("GET", "/food/meal-plan-access", member);

    expect([byMember.statusCode, unknown.statusCode]).toEqual([403, 404]);
    expect((list.json() as { members: unknown[] }).members).toEqual(
      expect.arrayContaining([
        { userId: admin, displayName: "Anna", access: "edit" },
        { userId: member, displayName: "Ben", access: "view" },
      ]),
    );
  });
});
