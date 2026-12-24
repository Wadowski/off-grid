// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { FoodMealPlanItem } from "./types.js";
import { usePlannedMealNutrition } from "./use-planned-meal-nutrition.js";

const mocks = vi.hoisted(() => ({ getMealVersionNutrition: vi.fn() }));

vi.mock("./food-api.js", () => ({ getMealVersionNutrition: mocks.getMealVersionNutrition }));

const item = { id: "item", mealId: "meal", versionNumber: 1 } as FoodMealPlanItem;

describe("usePlannedMealNutrition", () => {
  it("asks again for a meal whose calories could not be loaded", async () => {
    mocks.getMealVersionNutrition.mockRejectedValueOnce(new Error("offline")).mockResolvedValue({
      nutrients: [{ code: "energy", amountPerServing: 420, partial: false }],
    });
    const { result, rerender } = renderHook(({ items }) => usePlannedMealNutrition(items), {
      initialProps: { items: [item] },
    });
    await waitFor(() => expect(mocks.getMealVersionNutrition).toHaveBeenCalledTimes(1));

    rerender({ items: [item] });

    await waitFor(() => expect(result.current.item?.amountPerServing).toBe(420));
    expect(mocks.getMealVersionNutrition).toHaveBeenCalledTimes(2);
  });
});
