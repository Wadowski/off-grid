// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listMealTypes, loadFoodReferenceData, searchFoodMeals } from "../../food/food-api.js";
import { ToastProvider } from "../../toasts/index.js";
import { MealDiscoveryPage } from "./meal-discovery-page.js";

vi.mock("../../food/food-api.js", () => ({
  addMealPlanItem: vi.fn(),
  listMealTypes: vi.fn(),
  loadFoodReferenceData: vi.fn(),
  searchFoodMeals: vi.fn(),
}));

const meal = {
  id: "9a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
  currentVersionNumber: 1,
  currentVersion: { title: "Lentil soup", servings: 2, coverFileId: null },
  typeCodes: ["dinner"],
  nutrition: {
    nutrients: [{ code: "energy", amountPerServing: 320, partial: true }],
    allergenCodes: [],
    dietTypeCodes: [],
  },
};

const pageOf = (meals: readonly object[]) =>
  ({ meals, nextCursor: null }) as unknown as Awaited<ReturnType<typeof searchFoodMeals>>;

const renderPage = () =>
  render(
    <MemoryRouter>
      <ToastProvider placement="bottom-start">
        <MealDiscoveryPage />
      </ToastProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.resetAllMocks();
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  vi.mocked(listMealTypes).mockResolvedValue([{ code: "dinner", name: "Dinner" }]);
  vi.mocked(loadFoodReferenceData).mockResolvedValue({
    nutrients: [],
    categories: [],
    allergens: [{ code: "gluten", name: "Gluten" }],
    dietTypes: [{ code: "vegan", name: "Vegan" }],
  });
});

describe("MealDiscoveryPage", () => {
  it("shows a card that links to the meal and marks partial nutrition", async () => {
    vi.mocked(searchFoodMeals).mockResolvedValue(pageOf([meal]));
    renderPage();

    const link = await screen.findByRole("link", { name: "Lentil soup" });

    expect(link).toHaveAttribute("href", `/meals/${meal.id}`);
    expect(screen.getByTestId("meal-card-energy")).toHaveTextContent("320*");
    expect(screen.getByTestId("meal-card-protein")).toHaveTextContent("—");
    expect(screen.getByTestId("meal-cover-placeholder")).toBeInTheDocument();
  });

  it("offers a new meal when the server has none", async () => {
    vi.mocked(searchFoodMeals).mockResolvedValue(pageOf([]));

    renderPage();

    expect(await screen.findByTestId("meal-discovery-empty")).toBeInTheDocument();
  });

  it("searches with a chosen filter and clears it from the empty result", async () => {
    vi.mocked(searchFoodMeals).mockResolvedValue(pageOf([]));
    renderPage();
    await screen.findByTestId("meal-discovery-empty");

    fireEvent.click(screen.getByTestId("meal-filters-open"));
    fireEvent.click(await screen.findByTestId("filter-chip-vegan"));
    await waitFor(() =>
      expect(searchFoodMeals).toHaveBeenLastCalledWith(
        expect.objectContaining({ diet: ["vegan"] }),
        expect.any(AbortSignal),
      ),
    );
    fireEvent.click(await screen.findByTestId("meal-discovery-clear"));

    await waitFor(() => expect(screen.getByTestId("meal-discovery-empty")).toBeInTheDocument());
  });

  it("opens the add to plan sheet from a card", async () => {
    vi.mocked(searchFoodMeals).mockResolvedValue(pageOf([meal]));
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Add Lentil soup to plan" }));

    expect(screen.getByTestId("add-to-plan-sheet")).toBeInTheDocument();
  });
});
