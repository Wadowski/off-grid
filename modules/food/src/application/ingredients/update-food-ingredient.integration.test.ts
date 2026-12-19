// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { IngredientRecord } from "../../types.js";
import { IngredientArchivedError } from "../errors/ingredient-archived-error.js";
import { IngredientForbiddenError } from "../errors/ingredient-forbidden-error.js";
import { IngredientNotFoundError } from "../errors/ingredient-not-found-error.js";
import { IngredientVersionConflictError } from "../errors/ingredient-version-conflict-error.js";
import { UnknownReferenceError } from "../errors/unknown-reference-error.js";
import { archiveFoodIngredient } from "./archive-food-ingredient.js";
import { createFoodIngredient } from "./create-food-ingredient.js";
import { updateFoodIngredient } from "./update-food-ingredient.js";

describe("updateFoodIngredient", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let existing: IngredientRecord;
  const creator = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    existing = await createFoodIngredient(db.db, creator, {
      name: "Oats",
      categoryCode: "grains",
      unit: "g",
      nutrients: [{ code: "protein", amount: 13.5 }],
      allergenCodes: ["gluten"],
      dietTypeCodes: ["vegan"],
      translations: { pl: "Płatki owsiane" },
    });
    await db.admin.query("TRUNCATE outbox.event");
  });

  const outbox = async () =>
    (
      await db.admin.query<{ type: string; source_version: string; payload: unknown }>(
        "SELECT type, source_version, payload FROM outbox.event ORDER BY id",
      )
    ).rows;

  it("renames the ingredient and bumps the version", async () => {
    const updated = await updateFoodIngredient(db.db, creator, existing.id, {
      version: 1,
      name: "Rolled oats",
    });

    expect(updated).toMatchObject({ name: "Rolled oats", version: 2, unit: "g" });
    expect(updated.nutrients).toEqual(existing.nutrients);
    expect(updated.allergenCodes).toEqual(["gluten"]);
  });

  it("replaces a set that is sent and keeps one that is left out", async () => {
    const updated = await updateFoodIngredient(db.db, creator, existing.id, {
      version: 1,
      nutrients: [{ code: "fat", amount: 0 }],
      allergenCodes: [],
      translations: { en: "Oats" },
    });

    expect(updated.nutrients).toEqual([{ code: "fat", amount: 0 }]);
    expect(updated.allergenCodes).toEqual([]);
    expect(updated.translations).toEqual({ en: "Oats" });
    expect(updated.dietTypeCodes).toEqual(["vegan"]);
  });

  it("writes one ingredient-updated-v1 event with the new version", async () => {
    await updateFoodIngredient(db.db, creator, existing.id, { version: 1, name: "Rolled oats" });

    const events = await outbox();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      type: "ingredient-updated-v1",
      source_version: "2",
      payload: { ingredientId: existing.id, name: "Rolled oats", version: 2 },
    });
  });

  it("refuses a person who did not create it and changes nothing", async () => {
    await expect(
      updateFoodIngredient(db.db, randomUUID(), existing.id, { version: 1, name: "Mine" }),
    ).rejects.toBeInstanceOf(IngredientForbiddenError);

    expect(await outbox()).toEqual([]);
    const row = await db.admin.query("SELECT name, version FROM food.ingredient");
    expect(row.rows).toEqual([{ name: "Oats", version: 1 }]);
  });

  it("refuses a stale version and writes no event", async () => {
    await updateFoodIngredient(db.db, creator, existing.id, { version: 1, name: "Rolled oats" });
    await db.admin.query("TRUNCATE outbox.event");

    const failure = await updateFoodIngredient(db.db, creator, existing.id, {
      version: 1,
      name: "Again",
    }).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(IngredientVersionConflictError);
    expect((failure as IngredientVersionConflictError).currentVersion).toBe(2);
    expect(await outbox()).toEqual([]);
  });

  it("refuses an unknown code and keeps the old sets", async () => {
    await expect(
      updateFoodIngredient(db.db, creator, existing.id, {
        version: 1,
        nutrients: [{ code: "unobtainium", amount: 1 }],
      }),
    ).rejects.toBeInstanceOf(UnknownReferenceError);

    const rows = await db.admin.query("SELECT nutrient_code FROM food.ingredient_nutrient");
    expect(rows.rows).toEqual([{ nutrient_code: "protein" }]);
    expect(await outbox()).toEqual([]);
  });

  it("refuses an archived ingredient", async () => {
    await archiveFoodIngredient(db.db, creator, existing.id);

    await expect(
      updateFoodIngredient(db.db, creator, existing.id, { version: 2, name: "Late" }),
    ).rejects.toBeInstanceOf(IngredientArchivedError);
  });

  it("refuses an id that does not exist", async () => {
    await expect(
      updateFoodIngredient(db.db, creator, randomUUID(), { version: 1 }),
    ).rejects.toBeInstanceOf(IngredientNotFoundError);
  });
});
