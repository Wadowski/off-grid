// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { eventDefinitions } from "./event-definitions.js";
import { ingredientArchivedV1 } from "./ingredient-archived-v1.js";
import { ingredientCreatedV1 } from "./ingredient-created-v1.js";
import { ingredientUpdatedV1 } from "./ingredient-updated-v1.js";

const ingredientId = "0b9d4f6e-2f0e-4d62-8d0a-0c2f6a1f3a11";

const snapshot = {
  ingredientId,
  name: "Oats",
  categoryCode: "grains",
  unit: "g",
  nutrients: [{ code: "protein", amount: 13.5 }],
  allergenCodes: ["gluten"],
  dietTypeCodes: ["vegan"],
  archivedAt: null,
  version: 1,
};

describe("ingredient events", () => {
  it("registers the three events", () => {
    const names = eventDefinitions.map((definition) => definition.name);

    expect(names).toEqual(
      expect.arrayContaining([
        "ingredient-created-v1",
        "ingredient-updated-v1",
        "ingredient-archived-v1",
      ]),
    );
  });

  it.each([ingredientCreatedV1, ingredientUpdatedV1])(
    "accepts a full ingredient in $name",
    (event) => {
      expect(event.schema.parse(snapshot)).toEqual(snapshot);
    },
  );

  it("refuses a snapshot with a negative amount or an extra field", () => {
    const negative = { ...snapshot, nutrients: [{ code: "protein", amount: -1 }] };

    expect(ingredientCreatedV1.schema.safeParse(negative).success).toBe(false);
    expect(
      ingredientCreatedV1.schema.safeParse({ ...snapshot, createdBy: ingredientId }).success,
    ).toBe(false);
  });

  it("accepts an archived payload and refuses one without a time", () => {
    const archived = { ingredientId, archivedAt: "2026-12-25T10:00:00.000Z", version: 2 };

    expect(ingredientArchivedV1.schema.parse(archived)).toEqual(archived);
    expect(ingredientArchivedV1.schema.safeParse({ ...archived, archivedAt: null }).success).toBe(
      false,
    );
  });
});
