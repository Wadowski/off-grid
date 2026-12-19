// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { describe, expect, it } from "vitest";
import { createFoodIngredientCategory } from "./create-food-ingredient-category.js";

const databaseWhereCreateSucceeds = (calls: unknown[]) =>
  ({
    foodIngredientCategory: {
      create: async (args: unknown) => {
        calls.push(args);
        return {
          code: "nuts_and_seeds",
          translations: [
            { locale: "en", name: "Nuts and seeds" },
            { locale: "pl", name: "Nuts and seeds" },
          ],
        };
      },
    },
  }) as unknown as ModuleDatabase;

describe("createFoodIngredientCategory", () => {
  it("stores the category with its creator and the name in every locale", async () => {
    const calls: unknown[] = [];
    const result = await createFoodIngredientCategory(
      databaseWhereCreateSucceeds(calls),
      "user-1",
      "Nuts and seeds",
    );

    expect(result).toEqual({
      outcome: "created",
      value: { code: "nuts_and_seeds", name: "Nuts and seeds" },
    });
    expect(calls).toEqual([
      {
        data: {
          code: "nuts_and_seeds",
          createdBy: "user-1",
          translations: {
            create: [
              { locale: "en", name: "Nuts and seeds" },
              { locale: "pl", name: "Nuts and seeds" },
            ],
          },
        },
        include: { translations: true },
      },
    ]);
  });

  it("reports a conflict when the code already exists", async () => {
    const db = {
      foodIngredientCategory: {
        create: async () => {
          throw Object.assign(new Error("unique"), { code: "P2002" });
        },
      },
    } as unknown as ModuleDatabase;

    expect(await createFoodIngredientCategory(db, "user-1", "Vegetables")).toEqual({
      outcome: "conflict",
    });
  });

  it("reports an invalid name without touching the database", async () => {
    const db = {} as unknown as ModuleDatabase;

    expect(await createFoodIngredientCategory(db, "user-1", "!!!")).toEqual({
      outcome: "invalid",
    });
  });
});
