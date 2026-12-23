// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { addMealPlanItem } from "../../../../food/food-api.js";
import type { MealCard } from "../../../../meals/types.js";
import { ToastProvider } from "../../../../toasts/index.js";
import { AddToPlanSheet } from "./add-to-plan-sheet.js";

vi.mock("../../../../food/food-api.js", () => ({ addMealPlanItem: vi.fn() }));

const card: MealCard = {
  mealId: "9a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
  versionNumber: 3,
  title: "Lentil soup",
  servings: 4,
  coverFileId: null,
  typeNames: [],
  energy: { amountPerServing: 320.4, partial: false },
  protein: undefined,
  carbohydrates: undefined,
  fat: undefined,
};

const renderSheet = () =>
  render(
    <MemoryRouter>
      <ToastProvider placement="bottom-start">
        <AddToPlanSheet card={card} onClose={vi.fn()} />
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
});

describe("AddToPlanSheet", () => {
  it("adds the shown version with the default time of the food type and the meal servings", async () => {
    vi.mocked(addMealPlanItem).mockResolvedValue(undefined as never);
    renderSheet();

    expect(screen.getByText("Version 3 · 320 kcal per serving")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("filter-chip-lunch"));
    fireEvent.click(screen.getByTestId("add-to-plan-save"));

    await waitFor(() =>
      expect(addMealPlanItem).toHaveBeenCalledWith(expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), {
        mealId: card.mealId,
        versionNumber: 3,
        foodType: "lunch",
        startTime: "13:00",
        servings: 4,
      }),
    );
    expect(await screen.findByText("Added to your plan.")).toBeInTheDocument();
  });

  it("shows an error and stays open when the meal cannot be added", async () => {
    vi.mocked(addMealPlanItem).mockRejectedValue(new Error("archived"));
    renderSheet();

    fireEvent.click(screen.getByTestId("add-to-plan-save"));

    expect(await screen.findByText("The meal could not be added.")).toBeInTheDocument();
  });
});
