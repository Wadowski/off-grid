// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NutritionPage } from "./nutrition-page.js";

const ANNA = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const PIOTR = "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";

const mocks = vi.hoisted(() => ({
  getMemberNutrition: vi.fn(),
  loadFoodReferenceData: vi.fn(),
  listFamilyMembers: vi.fn(),
  session: vi.fn(),
}));

vi.mock("../../food/food-api.js", () => ({
  getMemberNutrition: mocks.getMemberNutrition,
  loadFoodReferenceData: mocks.loadFoodReferenceData,
}));

vi.mock("../../families/list-family-members.js", () => ({
  listFamilyMembers: mocks.listFamilyMembers,
}));

vi.mock("../../session/use-session.js", () => ({ useSession: mocks.session }));

const reference = {
  nutrients: [
    { code: "energy", group: "macro", unit: "kcal", name: "Energy" },
    { code: "carbohydrates", group: "macro", unit: "g", name: "Carbohydrates" },
    { code: "salt", group: "macro", unit: "g", name: "Salt" },
    { code: "iron", group: "micro", unit: "mg", name: "Iron" },
  ],
  allergens: [{ code: "milk", name: "Milk" }],
  dietTypes: [{ code: "vegetarian", name: "Vegetarian" }],
  categories: [],
};

const weekOf = (from: string, to: string) =>
  from === to ? [from] : ["02", "03", "04", "05", "06", "07", "08"].map((day) => `2026-03-${day}`);

const nutritionOf = (
  { member, from, to }: { member: string; from: string; to: string },
  overrides: Record<string, unknown> = {},
) => {
  const amount = member === ANNA ? 400 : 800;
  return {
    member,
    days: weekOf(from, to).map((date, index) => ({
      date,
      nutrients: index === 0 ? [{ code: "energy", amount, partial: true }] : [],
      meals:
        index === 0
          ? [
              {
                itemId: "item-1",
                mealId: "meal-1",
                foodType: "lunch",
                startTime: "13:00",
                title: "Beet soup",
                servings: 1,
                energy: { amount, partial: true },
              },
            ]
          : [],
    })),
    totals: [{ code: "energy", amount, partial: true }],
    daysWithMeals: 1,
    mealCount: 1,
    partialMeals: [{ date: "2026-03-02", title: "Beet soup" }],
    allergenCodes: ["milk"],
    dietTypes: [{ code: "vegetarian", mealCount: 1 }],
    ...overrides,
  };
};

const renderPage = (url = "/meals/planner/nutrition?date=2026-03-02", width = 1280) => {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("min-width") ? width >= 900 : width <= 639,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
  return render(
    <MemoryRouter initialEntries={[url]}>
      <NutritionPage />
    </MemoryRouter>,
  );
};

const total = () => screen.findByTestId("nutrition-energy-total");

describe("NutritionPage", () => {
  beforeEach(() => {
    mocks.session.mockReturnValue({
      status: "signedIn",
      activeFamilyId: "family-1",
      families: [],
      user: { id: ANNA, email: "anna@example.test", displayName: "Anna Kowalski" },
    });
    mocks.listFamilyMembers.mockResolvedValue([
      { userId: ANNA, displayName: "Anna Kowalski", role: "admin" },
      { userId: PIOTR, displayName: "Piotr Kowalski", role: "member" },
    ]);
    mocks.loadFoodReferenceData.mockResolvedValue(reference);
    mocks.getMemberNutrition.mockImplementation(async (query) => nutritionOf(query));
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows the week totals of the signed-in person", async () => {
    renderPage();

    expect(await total()).toHaveTextContent("400 kcal");
    expect(screen.getByTestId("nutrition-partial-banner")).toHaveTextContent(
      "Partial totals: Beet soup on Mon 2 has ingredients without nutrition values.",
    );
    expect(screen.getByTestId("nutrition-energy-partial")).toBeInTheDocument();
    expect(screen.getByText("Vegetarian: 1 of 1 meal")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tue 3: no meals. Show day" })).toBeInTheDocument();
    expect(mocks.getMemberNutrition).toHaveBeenCalledWith({
      member: ANNA,
      from: "2026-03-02",
      to: "2026-03-08",
    });
  });

  it("shows another member's totals after they are chosen", async () => {
    renderPage();
    await total();

    fireEvent.click(screen.getByTestId(`nutrition-member-${PIOTR}`));

    expect(await screen.findByText("800 kcal")).toBeInTheDocument();
    expect(screen.getByTestId(`nutrition-member-${PIOTR}`)).toHaveAttribute("aria-pressed", "true");
  });

  it("opens a day from the chart with its meals", async () => {
    renderPage();
    await total();

    fireEvent.click(screen.getByRole("button", { name: "Mon 2: 400 kcal, partial. Show day" }));

    expect(await screen.findByRole("link", { name: "Beet soup" })).toHaveAttribute(
      "href",
      "/meals/meal-1",
    );
    expect(screen.getByText("Monday total")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next day" })).toBeInTheDocument();
  });

  it("tells a day without an energy value apart from a day without meals", async () => {
    mocks.getMemberNutrition.mockImplementation(async (query) => {
      const nutrition = nutritionOf(query);
      return {
        ...nutrition,
        days: nutrition.days.map((day) => ({ ...day, nutrients: [] })),
        totals: [],
      };
    });
    renderPage();

    expect(
      await screen.findByRole("button", { name: "Mon 2: no energy value. Show day" }),
    ).toHaveTextContent("?");
    expect(screen.getByText("? No energy value.")).toBeInTheDocument();
    expect(screen.queryByText("* Striped: partial total.")).not.toBeInTheDocument();
  });

  it("hides and shows the micronutrients", async () => {
    renderPage();
    await total();
    const toggle = screen.getByTestId("nutrition-micros-toggle");
    expect(within(screen.getByTestId("nutrition-micros")).getByText("Iron")).toBeInTheDocument();

    fireEvent.click(toggle);

    expect(screen.queryByTestId("nutrition-micros")).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("says when no meals are planned and offers the plan", async () => {
    mocks.getMemberNutrition.mockImplementation(async (query) =>
      nutritionOf(query, { mealCount: 0 }),
    );
    renderPage();

    expect(
      await screen.findByText("No meals planned for Anna in this period."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the plan" })).toHaveAttribute(
      "href",
      "/meals/planner?date=2026-03-02",
    );
  });

  it("offers to try again when the totals cannot be loaded", async () => {
    mocks.getMemberNutrition.mockRejectedValueOnce(new Error("offline"));
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await total()).toHaveTextContent("400 kcal");
  });

  it("falls back to the signed-in person for someone outside the family", async () => {
    renderPage("/meals/planner/nutrition?date=2026-03-02&member=nobody");

    await total();

    expect(screen.getByTestId(`nutrition-member-${ANNA}`)).toHaveAttribute("aria-pressed", "true");
  });

  it("shows only the signed-in person without a family", async () => {
    mocks.session.mockReturnValue({
      status: "signedIn",
      activeFamilyId: null,
      families: [],
      user: { id: ANNA, email: "anna@example.test", displayName: "Anna Kowalski" },
    });
    renderPage("/meals/planner/nutrition?date=2026-03-02", 390);

    await total();

    expect(screen.getByRole("group", { name: "Family member" }).children).toHaveLength(1);
    expect(mocks.listFamilyMembers).not.toHaveBeenCalled();
  });
});
