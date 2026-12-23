// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listMealTypes, searchFoodMeals } from "./food-api.js";
import type { MealDiscoveryFilters } from "./types.js";
import { useMealDiscovery } from "./use-meal-discovery.js";

vi.mock("./food-api.js", () => ({ listMealTypes: vi.fn(), searchFoodMeals: vi.fn() }));

const noFilters: MealDiscoveryFilters = {
  query: "",
  typeCodes: [],
  dietTypeCodes: [],
  allergenCodes: [],
  maxPrepMinutes: undefined,
};

const mealTitled = (title: string) => ({
  id: title,
  currentVersionNumber: 1,
  currentVersion: { title, servings: 2, coverFileId: null },
  typeCodes: [],
  nutrition: { nutrients: [], allergenCodes: [], dietTypeCodes: [] },
});

const pageOf = (titles: readonly string[], nextCursor: string | null) =>
  ({ meals: titles.map(mealTitled), nextCursor }) as unknown as Awaited<
    ReturnType<typeof searchFoodMeals>
  >;

const titlesOf = (cards: readonly { readonly title: string }[]) => cards.map((card) => card.title);

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(listMealTypes).mockResolvedValue([]);
});

describe("useMealDiscovery", () => {
  it("loads the first page and appends the next one", async () => {
    vi.mocked(searchFoodMeals)
      .mockResolvedValueOnce(pageOf(["Apple pie"], "next-1"))
      .mockResolvedValueOnce(pageOf(["Bread"], null));
    const { result } = renderHook(() => useMealDiscovery(noFilters));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await act(() => result.current.loadMore());

    expect(titlesOf(result.current.cards)).toEqual(["Apple pie", "Bread"]);
    expect(result.current.hasMore).toBe(false);
  });

  it("searches again when a filter changes", async () => {
    vi.mocked(searchFoodMeals).mockResolvedValue(pageOf([], null));
    const { rerender } = renderHook((filters) => useMealDiscovery(filters), {
      initialProps: noFilters,
    });
    await waitFor(() => expect(searchFoodMeals).toHaveBeenCalledTimes(1));

    rerender({ ...noFilters, dietTypeCodes: ["vegan"] });

    await waitFor(() =>
      expect(searchFoodMeals).toHaveBeenLastCalledWith(
        expect.objectContaining({ diet: ["vegan"] }),
        expect.any(AbortSignal),
      ),
    );
  });

  it("reports a failed search", async () => {
    vi.mocked(searchFoodMeals).mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useMealDiscovery(noFilters));

    await waitFor(() => expect(result.current.status).toBe("failed"));
  });

  it("keeps the loaded meals when loading more fails", async () => {
    vi.mocked(searchFoodMeals)
      .mockResolvedValueOnce(pageOf(["Apple pie"], "next-1"))
      .mockRejectedValueOnce(new Error("offline"));
    const { result } = renderHook(() => useMealDiscovery(noFilters));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await act(() => result.current.loadMore());

    expect(result.current.loadMoreFailed).toBe(true);
    expect(titlesOf(result.current.cards)).toEqual(["Apple pie"]);
  });
});
