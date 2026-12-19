// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { IngredientRecord } from "../../types.js";
import { IngredientForbiddenError } from "../errors/ingredient-forbidden-error.js";
import { IngredientNotFoundError } from "../errors/ingredient-not-found-error.js";
import { archiveFoodIngredient } from "./archive-food-ingredient.js";
import { createFoodIngredient } from "./create-food-ingredient.js";
import { getFoodIngredient } from "./get-food-ingredient.js";

describe("archiveFoodIngredient", { timeout: 60_000 }, () => {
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
      nutrients: [],
      allergenCodes: [],
      dietTypeCodes: [],
      translations: {},
    });
    await db.admin.query("TRUNCATE outbox.event");
  });

  const outboxTypes = async () =>
    (await db.admin.query<{ type: string }>("SELECT type FROM outbox.event ORDER BY id")).rows.map(
      (row) => row.type,
    );

  it("archives the ingredient, bumps the version and keeps it readable", async () => {
    const archived = await archiveFoodIngredient(db.db, creator, existing.id);

    expect(archived.archivedAt).not.toBeNull();
    expect(archived.version).toBe(2);
    expect(await getFoodIngredient(db.db, existing.id)).toEqual(archived);
  });

  it("writes one ingredient-archived-v1 event", async () => {
    await archiveFoodIngredient(db.db, creator, existing.id);

    const events = await db.admin.query<{ source_version: string; payload: unknown }>(
      "SELECT source_version, payload FROM outbox.event",
    );
    expect(events.rows).toEqual([
      {
        source_version: "2",
        payload: {
          ingredientId: existing.id,
          archivedAt: expect.any(String),
          version: 2,
        },
      },
    ]);
  });

  it("does nothing the second time", async () => {
    const first = await archiveFoodIngredient(db.db, creator, existing.id);
    const second = await archiveFoodIngredient(db.db, creator, existing.id);

    expect(second).toEqual(first);
    expect(await outboxTypes()).toEqual(["ingredient-archived-v1"]);
  });

  it("refuses a person who did not create it", async () => {
    await expect(archiveFoodIngredient(db.db, randomUUID(), existing.id)).rejects.toBeInstanceOf(
      IngredientForbiddenError,
    );

    expect(await outboxTypes()).toEqual([]);
    expect((await getFoodIngredient(db.db, existing.id)).archivedAt).toBeNull();
  });

  it("refuses an id that does not exist", async () => {
    await expect(archiveFoodIngredient(db.db, creator, randomUUID())).rejects.toBeInstanceOf(
      IngredientNotFoundError,
    );
  });
});
