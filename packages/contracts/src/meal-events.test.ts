// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { eventDefinitions } from "./event-definitions.js";
import { mealArchivedV1 } from "./meal-archived-v1.js";
import { mealCreatedV1 } from "./meal-created-v1.js";
import { mealTypesChangedV1 } from "./meal-types-changed-v1.js";
import { mealVersionPublishedV1 } from "./meal-version-published-v1.js";

const mealId = "0b9d4f6e-2f0e-4d62-8d0a-0c2f6a1f3a11";
const ingredientId = "5c1d3a2e-7b8f-4e6a-9d10-3f2b1c0a9e88";

const snapshot = {
  mealId,
  versionNumber: 1,
  title: "Porridge",
  description: null,
  servings: 2,
  prepMinutes: 5,
  cookMinutes: null,
  difficulty: "easy",
  coverFileId: null,
  ingredients: [{ ingredientId, quantity: 50, optional: false }],
  version: 1,
};

describe("meal events", () => {
  it("registers the three events", () => {
    const names = eventDefinitions.map((definition) => definition.name);

    expect(names).toEqual(
      expect.arrayContaining([
        "meal-created-v1",
        "meal-version-published-v1",
        "meal-archived-v1",
        "meal-types-changed-v1",
      ]),
    );
  });

  it("accepts a created meal with and without a fork origin", () => {
    expect(mealCreatedV1.schema.parse({ ...snapshot, forkedFrom: null })).toEqual({
      ...snapshot,
      forkedFrom: null,
    });
    const forked = { ...snapshot, forkedFrom: { mealId: ingredientId, versionNumber: 3 } };

    expect(mealCreatedV1.schema.parse(forked)).toEqual(forked);
  });

  it("refuses a created meal without the fork origin field", () => {
    expect(mealCreatedV1.schema.safeParse(snapshot).success).toBe(false);
  });

  it("accepts a published version and refuses an extra creator field", () => {
    expect(mealVersionPublishedV1.schema.parse(snapshot)).toEqual(snapshot);
    expect(
      mealVersionPublishedV1.schema.safeParse({ ...snapshot, createdBy: mealId }).success,
    ).toBe(false);
  });

  it("accepts a types change with the meal's sorted codes and refuses an empty code", () => {
    const changed = { mealId, typeCodes: ["pasta", "vegetarian"], version: 3 };

    expect(mealTypesChangedV1.schema.parse(changed)).toEqual(changed);
    expect(mealTypesChangedV1.schema.safeParse({ ...changed, typeCodes: [""] }).success).toBe(
      false,
    );
    expect(mealTypesChangedV1.schema.safeParse({ ...changed, creatorId: mealId }).success).toBe(
      false,
    );
  });

  it("refuses a snapshot without ingredients quantities above zero", () => {
    const zero = { ...snapshot, ingredients: [{ ingredientId, quantity: 0, optional: false }] };

    expect(mealVersionPublishedV1.schema.safeParse(zero).success).toBe(false);
  });

  it("accepts an archived payload and refuses one without a time", () => {
    const archived = { mealId, archivedAt: "2026-12-26T10:00:00.000Z", version: 2 };

    expect(mealArchivedV1.schema.parse(archived)).toEqual(archived);
    expect(mealArchivedV1.schema.safeParse({ ...archived, archivedAt: null }).success).toBe(false);
  });
});
