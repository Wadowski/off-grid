// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listMealPlans } from "../../../../food/food-api.js";
import { PlannedMealCard } from "./planned-meal-card.js";

vi.mock("../../../../food/food-api.js", () => ({ listMealPlans: vi.fn() }));

const ITEM_ID = "b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e";

const planWith = (itemId: string) =>
  ({
    plans: [
      {
        items: [
          {
            id: itemId,
            title: "Fish pie",
            foodType: "dinner",
            date: "2026-11-20",
            startTime: "18:00",
          },
        ],
      },
    ],
  }) as Awaited<ReturnType<typeof listMealPlans>>;

const renderCard = () =>
  render(
    <MemoryRouter>
      <PlannedMealCard plannedMeal={{ itemId: ITEM_ID, date: "2026-11-20" }} />
    </MemoryRouter>,
  );

const plannerLink = () => screen.getByRole("link", { name: "Open in planner" });

describe("PlannedMealCard", () => {
  beforeEach(() => {
    vi.mocked(listMealPlans).mockReset();
  });

  it("shows the planned meal and links to its day in the planner", async () => {
    vi.mocked(listMealPlans).mockResolvedValue(planWith(ITEM_ID));
    renderCard();

    expect(await screen.findByText("Fish pie")).toBeTruthy();
    expect(screen.getByText(/^Dinner · .* · 18:00$/)).toBeTruthy();
    expect(plannerLink().getAttribute("href")).toBe("/meals/planner?date=2026-11-20");
  });

  it("shows a skeleton while the meal plan loads", () => {
    vi.mocked(listMealPlans).mockReturnValue(new Promise(() => {}));
    renderCard();

    expect(screen.getByTestId("planned-meal-skeleton")).toBeTruthy();
  });

  it.each([
    ["the meal is not in the plan", () => Promise.resolve(planWith("another-item"))],
    ["the meal plan cannot be loaded", () => Promise.reject(new Error("offline"))],
  ])("keeps only the heading and the link when %s", async (_, answer) => {
    vi.mocked(listMealPlans).mockImplementation(answer);
    renderCard();

    await vi.waitFor(() => expect(screen.queryByTestId("planned-meal-skeleton")).toBeNull());
    expect(screen.getByText("Planned meal")).toBeTruthy();
    expect(screen.queryByText("Fish pie")).toBeNull();
    expect(plannerLink()).toBeTruthy();
  });
});
