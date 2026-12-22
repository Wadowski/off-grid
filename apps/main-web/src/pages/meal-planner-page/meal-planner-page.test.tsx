// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MealPlannerPage } from "./meal-planner-page.js";

const mocks = vi.hoisted(() => ({
  listMealPlans: vi.fn(),
  searchFoodMeals: vi.fn(),
  getMealVersion: vi.fn(),
  removeMealPlanItem: vi.fn(),
  addMealPlanItem: vi.fn(),
  moveMealPlanItem: vi.fn(),
}));

vi.mock("../../food/food-api.js", () => ({
  listMealPlans: mocks.listMealPlans,
  searchFoodMeals: mocks.searchFoodMeals,
  getMealVersion: mocks.getMealVersion,
  removeMealPlanItem: mocks.removeMealPlanItem,
  addMealPlanItem: mocks.addMealPlanItem,
  moveMealPlanItem: mocks.moveMealPlanItem,
}));

const MEAL_ID = "9a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const ITEM_ID = "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";
const NOW = "2026-12-19T10:00:00.000Z";

const item = {
  id: ITEM_ID,
  date: "2026-03-02",
  foodType: "breakfast",
  startTime: "08:00",
  durationMinutes: 30,
  servings: 1,
  notes: null,
  status: "planned",
  mealId: MEAL_ID,
  mealVersionId: "0f1e2d3c-4b5a-4968-8778-6a5b4c3d2e1f",
  versionNumber: 1,
  latestVersionNumber: 1,
  newerVersionAvailable: false,
  title: "Porridge",
  version: 1,
  createdAt: NOW,
  updatedAt: NOW,
};

const setViewport = (wide: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches: wide,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
};

const renderPlannerAt = (date: string) =>
  render(
    <MemoryRouter initialEntries={[`/meals/planner?date=${date}`]}>
      <MealPlannerPage />
    </MemoryRouter>,
  );

describe("MealPlannerPage", () => {
  beforeEach(() => {
    mocks.listMealPlans.mockResolvedValue({
      plans: [{ date: "2026-03-02", notes: null, version: 1, items: [item] }],
    });
    mocks.searchFoodMeals.mockResolvedValue({ meals: [], nextCursor: null });
    mocks.getMealVersion.mockResolvedValue({ steps: [] });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows the planned meal in its food type row on a wide screen", async () => {
    setViewport(true);

    renderPlannerAt("2026-03-02");

    expect(await screen.findByTestId("meal-planner-week")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId("meal-planner-breakfast-2026-03-02")).toHaveTextContent("Porridge"),
    );
  });

  it("shows only the requested day on a narrow screen", async () => {
    setViewport(false);

    renderPlannerAt("2026-03-02");

    expect(await screen.findByTestId("meal-planner-day")).toBeInTheDocument();
    const columns = screen.getAllByTestId("meal-planner-day-column");
    expect(columns.length).toBeGreaterThan(0);
    columns.forEach((column) => expect(column).toHaveAttribute("data-date", "2026-03-02"));
    await waitFor(() =>
      expect(screen.getByTestId("meal-planner-breakfast-2026-03-02")).toHaveTextContent("Porridge"),
    );
  });

  it("says a day has no meals when nothing is planned", async () => {
    setViewport(false);
    mocks.listMealPlans.mockResolvedValue({ plans: [] });

    renderPlannerAt("2026-03-02");

    expect(await screen.findByText("No meals are planned for this day.")).toBeInTheDocument();
  });
});
