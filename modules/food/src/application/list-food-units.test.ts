// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { describe, expect, it } from "vitest";
import { listFoodUnits } from "./list-food-units.js";

describe("listFoodUnits", () => {
  it("returns the stored units ordered by code", async () => {
    const calls: unknown[] = [];
    const db = {
      foodUnit: {
        findMany: async (args: unknown) => {
          calls.push(args);
          return [
            { code: "g", kind: "mass" },
            { code: "ml", kind: "volume" },
            { code: "piece", kind: "count" },
          ];
        },
      },
    } as unknown as ModuleDatabase;

    const result = await listFoodUnits(db);

    expect(calls).toEqual([{ orderBy: { code: "asc" } }]);
    expect(result).toEqual({
      units: [
        { code: "g", kind: "mass" },
        { code: "ml", kind: "volume" },
        { code: "piece", kind: "count" },
      ],
    });
  });
});
