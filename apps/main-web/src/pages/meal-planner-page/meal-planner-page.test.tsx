// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../toasts/index.js";
import { MealPlannerPage } from "./meal-planner-page.js";

const mocks = vi.hoisted(() => ({
  listMealPlans: vi.fn(),
  searchFoodMeals: vi.fn(),
  getMealVersion: vi.fn(),
  getMealVersionNutrition: vi.fn(),
  removeMealPlanItem: vi.fn(),
  addMealPlanItem: vi.fn(),
  moveMealPlanItem: vi.fn(),
  listMealPlanAccess: vi.fn(),
  useSession: vi.fn(),
}));

vi.mock("../../food/food-api.js", () => ({
  listMealPlans: mocks.listMealPlans,
  searchFoodMeals: mocks.searchFoodMeals,
  getMealVersion: mocks.getMealVersion,
  getMealVersionNutrition: mocks.getMealVersionNutrition,
  removeMealPlanItem: mocks.removeMealPlanItem,
  addMealPlanItem: mocks.addMealPlanItem,
  moveMealPlanItem: mocks.moveMealPlanItem,
  listMealPlanAccess: mocks.listMealPlanAccess,
}));

vi.mock("../../session/use-session.js", () => ({ useSession: mocks.useSession }));

const MEAL_ID = "9a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const ITEM_ID = "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";

const item = {
  id: ITEM_ID,
  date: "2026-03-02",
  foodType: "breakfast",
  startTime: "08:00",
  durationMinutes: 30,
  servings: 1,
  status: "planned",
  mealId: MEAL_ID,
  versionNumber: 1,
  newerVersionAvailable: false,
  title: "Porridge",
  version: 1,
  everyone: false,
  assignees: [{ userId: "me", displayName: "Anna", servings: null }],
};

const familyItem = {
  ...item,
  id: "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e",
  foodType: "dinner",
  title: "Pizza",
  assignees: [{ userId: "other", displayName: "Piotr", servings: null }],
};

const planOf = (scope: string, canEdit: boolean, ...items: readonly object[]) => ({
  date: "2026-03-02",
  scope,
  canEdit,
  notes: null,
  version: 1,
  items,
});

const plansOf = (...items: readonly object[]) => ({
  plans: [{ date: "2026-03-02", scope: "personal", canEdit: true, notes: null, version: 1, items }],
});

const libraryMeal = {
  id: MEAL_ID,
  currentVersion: { title: "Porridge", servings: 2, prepMinutes: 5, cookMinutes: 10 },
  nutrition: { nutrients: [{ code: "energy", amountPerServing: 420, partial: false }] },
};

const setViewport = (width: number) => {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("min-width") ? width >= 900 : width <= 639,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
};

const renderPlanner = (width = 1280) => {
  setViewport(width);
  return render(
    <MemoryRouter initialEntries={["/meals/planner?date=2026-03-02"]}>
      <ToastProvider placement="bottom-start">
        <MealPlannerPage />
      </ToastProvider>
    </MemoryRouter>,
  );
};

const slot = (foodType: string, date = "2026-03-02") =>
  screen.getByTestId(`meal-planner-${foodType}-${date}`);

const signInToFamily = (access: "view" | "edit") => {
  mocks.useSession.mockReturnValue({
    status: "signedIn",
    user: { id: "me" },
    activeFamilyId: "family",
  });
  mocks.listMealPlanAccess.mockResolvedValue({
    members: [
      { userId: "me", displayName: "Anna", access },
      { userId: "other", displayName: "Piotr", access: "edit" },
    ],
  });
  mocks.listMealPlans.mockResolvedValue({
    plans: [planOf("personal", true, item), planOf("family", access === "edit", familyItem)],
  });
};

const showPlans = (name: string) =>
  fireEvent.click(
    within(screen.getByRole("group", { name: "Plans to show" })).getByRole("button", { name }),
  );

const openActionsOnPhone = async () => {
  fireEvent.click(await screen.findByTestId(`planner-menu-${ITEM_ID}`));
};

describe("MealPlannerPage", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
    mocks.useSession.mockReturnValue({ status: "loading" });
    mocks.listMealPlans.mockResolvedValue(plansOf(item));
    mocks.searchFoodMeals.mockResolvedValue({ meals: [libraryMeal], nextCursor: null });
    mocks.getMealVersion.mockResolvedValue({ steps: [] });
    mocks.getMealVersionNutrition.mockResolvedValue(libraryMeal.nutrition);
  });

  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("shows the planned meal in its row with the default time of the type", async () => {
    renderPlanner();

    await screen.findByTestId("meal-planner-week");

    expect(slot("breakfast")).toHaveTextContent("Porridge");
    expect(screen.getByText("08:00")).toBeInTheDocument();
    expect(screen.getByText("16:00")).toBeInTheDocument();
  });

  it("totals the calories of each day and shows a dash for a day without any", async () => {
    renderPlanner();

    await waitFor(() =>
      expect(screen.getByTestId("planner-day-total-2026-03-02")).toHaveTextContent("420 kcal"),
    );
    expect(screen.getByTestId("planner-day-total-2026-03-03")).toHaveTextContent("—");
  });

  it("marks a total as partial when a value is partial", async () => {
    mocks.getMealVersionNutrition.mockResolvedValue({
      nutrients: [{ code: "energy", amountPerServing: 420, partial: true }],
    });

    renderPlanner();

    await waitFor(() =>
      expect(screen.getByTestId("planner-day-total-2026-03-02")).toHaveTextContent(
        "420* kcalpartial",
      ),
    );
  });

  it("notes a newer version and an overdue prep step on the card", async () => {
    mocks.listMealPlans.mockResolvedValue(plansOf({ ...item, newerVersionAvailable: true }));
    mocks.getMealVersion.mockResolvedValue({
      steps: [{ prepLeadTimeMinutes: 60, prepLabel: "Soak oats" }],
    });

    renderPlanner();

    expect(await screen.findByText("New version")).toBeInTheDocument();
    expect(await screen.findByText("Start prep now: Soak oats")).toBeInTheDocument();
  });

  it("adds the chosen meal to the slot of the empty cell", async () => {
    mocks.addMealPlanItem.mockResolvedValue(undefined);
    renderPlanner();

    fireEvent.click(await screen.findByTestId("planner-add-lunch-2026-03-03"));
    fireEvent.click(await screen.findByRole("radio", { name: /Porridge/ }));
    fireEvent.click(screen.getByTestId("planner-add-save"));

    await waitFor(() =>
      expect(mocks.addMealPlanItem).toHaveBeenCalledWith("2026-03-03", {
        foodType: "lunch",
        mealId: MEAL_ID,
        startTime: "13:00",
        scope: "personal",
        servings: 2,
      }),
    );
    await waitFor(() => expect(screen.queryByTestId("planner-add-dialog")).not.toBeInTheDocument());
  });

  it("searches the meals by the typed text", async () => {
    renderPlanner();

    fireEvent.click(await screen.findByTestId("planner-add"));
    fireEvent.change(screen.getByTestId("planner-add-search"), { target: { value: "porr" } });

    await waitFor(() =>
      expect(mocks.searchFoodMeals).toHaveBeenCalledWith(
        { q: "porr", limit: 100 },
        expect.anything(),
      ),
    );
  });

  it("says when the meal could not be added", async () => {
    mocks.addMealPlanItem.mockRejectedValue(new Error("refused"));
    renderPlanner();

    fireEvent.click(await screen.findByTestId("planner-add"));
    fireEvent.click(await screen.findByRole("radio", { name: /Porridge/ }));
    fireEvent.click(screen.getByTestId("planner-add-save"));

    expect(await screen.findByText("The meal could not be added.")).toHaveAttribute(
      "role",
      "alert",
    );
  });

  it("moves a meal with only the changed fields and only when something changed", async () => {
    mocks.moveMealPlanItem.mockResolvedValue(undefined);
    renderPlanner(390);

    await openActionsOnPhone();
    fireEvent.click(screen.getByTestId(`planner-move-${ITEM_ID}`));
    const dialog = await screen.findByTestId("planner-move-dialog");

    expect(dialog).toHaveTextContent("Porridge · now Monday breakfast");
    expect(within(dialog).getByTestId("planner-move-save")).toBeDisabled();

    fireEvent.click(within(dialog).getByTestId("planner-move-day-2026-03-05"));
    fireEvent.click(within(dialog).getByTestId("planner-move-save"));

    await waitFor(() =>
      expect(mocks.moveMealPlanItem).toHaveBeenCalledWith(
        expect.objectContaining({ id: ITEM_ID }),
        { date: "2026-03-05" },
      ),
    );
  });

  it("removes a planned meal and says when that fails", async () => {
    mocks.removeMealPlanItem.mockRejectedValue(new Error("offline"));
    renderPlanner(390);

    await openActionsOnPhone();
    fireEvent.click(screen.getByTestId(`planner-remove-${ITEM_ID}`));

    expect(await screen.findByText("The meal could not be removed.")).toBeInTheDocument();
    expect(mocks.removeMealPlanItem).toHaveBeenCalledWith("2026-03-02", ITEM_ID);
  });

  it("keeps the week on screen while it reloads after a change", async () => {
    mocks.removeMealPlanItem.mockResolvedValue(undefined);
    renderPlanner(390);
    await openActionsOnPhone();
    mocks.listMealPlans.mockReturnValue(new Promise(() => undefined));

    fireEvent.click(screen.getByTestId(`planner-remove-${ITEM_ID}`));

    await waitFor(() => expect(mocks.listMealPlans).toHaveBeenCalledTimes(2));
    expect(screen.getByTestId("meal-planner-day")).toBeInTheDocument();
    expect(screen.queryByTestId("meal-planner-loading")).not.toBeInTheDocument();
  });

  it("shows the chosen day of the week strip on a phone", async () => {
    mocks.listMealPlans.mockResolvedValue(plansOf(item));
    renderPlanner(390);

    expect(await screen.findByTestId("planner-day-summary")).toHaveTextContent("Monday, 1 meal");
    expect(screen.getByRole("button", { name: "Monday 2, 1 meal" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Tuesday 3, no meals" }));

    expect(screen.getByTestId("planner-day-summary")).toHaveTextContent("Tuesday, no meals");
    expect(screen.getByRole("button", { name: "Add breakfast" })).toBeInTheDocument();
  });

  it("offers to create a meal when there are no meals and nothing is planned", async () => {
    mocks.listMealPlans.mockResolvedValue({ plans: [] });
    mocks.searchFoodMeals.mockResolvedValue({ meals: [], nextCursor: null });

    renderPlanner();

    expect(await screen.findByText("You have no meals yet.")).toBeInTheDocument();
    expect(screen.queryByTestId("planner-add")).not.toBeInTheDocument();
  });

  it("keeps the planner when the week has meals although the library is empty", async () => {
    mocks.searchFoodMeals.mockResolvedValue({ meals: [], nextCursor: null });

    renderPlanner();

    expect(await screen.findByTestId("meal-planner-week")).toBeInTheDocument();
  });

  it("shows that the planner is loading", async () => {
    mocks.listMealPlans.mockReturnValue(new Promise(() => undefined));

    renderPlanner();

    expect(await screen.findByText("Loading the meal planner")).toBeInTheDocument();
  });

  it("offers to retry when the plans cannot be loaded", async () => {
    mocks.listMealPlans.mockRejectedValueOnce(new Error("offline"));
    renderPlanner();

    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await screen.findByTestId("meal-planner-week")).toBeInTheDocument();
  });

  it("shows the week chosen while a change was still being saved", async () => {
    let finish: () => void = () => undefined;
    mocks.removeMealPlanItem.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
    renderPlanner(390);
    await openActionsOnPhone();
    fireEvent.click(screen.getByTestId(`planner-remove-${ITEM_ID}`));
    fireEvent.click(screen.getByRole("button", { name: "Next week" }));
    await waitFor(() => expect(mocks.listMealPlans).toHaveBeenCalledTimes(2));

    finish();

    await waitFor(() => expect(mocks.listMealPlans).toHaveBeenCalledTimes(3));
    expect(mocks.listMealPlans).toHaveBeenLastCalledWith({
      from: "2026-03-09",
      to: "2026-03-15",
    });
  });

  it("asks for a single meal to learn whether there are any", async () => {
    renderPlanner();

    await screen.findByTestId("meal-planner-week");

    expect(mocks.searchFoodMeals).toHaveBeenCalledWith({ limit: 1 }, expect.anything());
  });

  it("keeps the picked meal when the search no longer lists it", async () => {
    renderPlanner();
    fireEvent.click(await screen.findByTestId("planner-add-lunch-2026-03-03"));
    fireEvent.click(await screen.findByTestId(`planner-meal-radio-${MEAL_ID}`));
    mocks.searchFoodMeals.mockResolvedValue({ meals: [], nextCursor: null });

    fireEvent.change(screen.getByTestId("planner-add-search"), { target: { value: "soup" } });

    expect(await screen.findByText("No meals match your search")).toBeInTheDocument();
    expect(screen.getByTestId("planner-add-save")).toBeEnabled();
  });

  it("explains the mark of a partial total", async () => {
    mocks.getMealVersionNutrition.mockResolvedValue({
      nutrients: [{ code: "energy", amountPerServing: 420, partial: true }],
    });
    renderPlanner();

    expect(await screen.findByText("* Partial: some ingredients have no data")).toBeInTheDocument();
  });

  it("can be cancelled on a phone and names the day tiles", async () => {
    renderPlanner(390);
    await openActionsOnPhone();
    fireEvent.click(screen.getByTestId(`planner-move-${ITEM_ID}`));

    expect(screen.getByRole("group", { name: "Move to day" })).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("planner-move-cancel"));

    expect(screen.queryByTestId("planner-move-dialog")).not.toBeInTheDocument();
  });

  it("shows no plan filter and no assignee labels without a family", async () => {
    renderPlanner();

    await screen.findByTestId("meal-planner-week");

    expect(screen.queryByRole("group", { name: "Plans to show" })).not.toBeInTheDocument();
    expect(screen.queryByText("Only you")).not.toBeInTheDocument();
    expect(mocks.listMealPlanAccess).not.toHaveBeenCalled();
  });

  it("merges both plans by default and narrows them with the filter", async () => {
    signInToFamily("edit");
    renderPlanner();
    await screen.findByTestId("meal-planner-week");

    expect(slot("breakfast")).toHaveTextContent("Porridge");
    expect(slot("breakfast")).toHaveTextContent("Only you");
    expect(slot("dinner")).toHaveTextContent("Pizza");
    expect(screen.getByRole("img", { name: "Piotr" })).toBeInTheDocument();

    showPlans("Mine");
    expect(slot("breakfast")).toHaveTextContent("Porridge");
    expect(slot("dinner")).not.toHaveTextContent("Pizza");

    showPlans("Family");
    expect(slot("breakfast")).not.toHaveTextContent("Porridge");
    expect(slot("dinner")).toHaveTextContent("Pizza");
  });

  it("counts only the meals the person eats in the day total of every scope", async () => {
    signInToFamily("edit");
    renderPlanner();
    const total = () => screen.getByTestId("planner-day-total-2026-03-02");

    await waitFor(() => expect(total()).toHaveTextContent("420 kcal"));
    showPlans("Family");

    expect(total()).toHaveTextContent("420 kcal");
  });

  const startAddingFamilyMeal = async () => {
    fireEvent.click(await screen.findByTestId("planner-add-lunch-2026-03-03"));
    const dialog = await screen.findByTestId("planner-add-dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Family plan" }));
    fireEvent.click(await within(dialog).findByRole("radio", { name: /Porridge/ }));
    return dialog;
  };

  it("adds a family meal for everyone without servings of its own", async () => {
    signInToFamily("edit");
    mocks.addMealPlanItem.mockResolvedValue(undefined);
    renderPlanner();

    const dialog = await startAddingFamilyMeal();
    expect(within(dialog).queryByTestId("planner-add-servings")).not.toBeInTheDocument();
    fireEvent.click(within(dialog).getByTestId("planner-add-save"));

    await waitFor(() =>
      expect(mocks.addMealPlanItem).toHaveBeenCalledWith("2026-03-03", {
        foodType: "lunch",
        mealId: MEAL_ID,
        startTime: "13:00",
        scope: "family",
      }),
    );
  });

  it("sends the chosen members and leaves out a cleared override", async () => {
    signInToFamily("edit");
    const anna = "9a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
    mocks.listMealPlanAccess.mockResolvedValue({
      members: [{ userId: anna, displayName: "Anna", access: "edit" }],
    });
    mocks.addMealPlanItem.mockResolvedValue(undefined);
    renderPlanner();

    const dialog = await startAddingFamilyMeal();
    fireEvent.click(await within(dialog).findByRole("checkbox", { name: /Anna/ }));
    fireEvent.change(within(dialog).getByRole("spinbutton", { name: "Servings for Anna" }), {
      target: { value: "" },
    });
    fireEvent.click(within(dialog).getByTestId("planner-add-save"));

    await waitFor(() =>
      expect(mocks.addMealPlanItem).toHaveBeenCalledWith(
        "2026-03-03",
        expect.objectContaining({ assignees: [{ userId: anna }] }),
      ),
    );
  });

  it("cannot add a family meal while the members cannot be loaded", async () => {
    signInToFamily("edit");
    mocks.listMealPlanAccess.mockRejectedValue(new Error("refused"));
    renderPlanner();

    const dialog = await startAddingFamilyMeal();

    expect(
      await within(dialog).findByText("The family members could not be loaded."),
    ).toBeInTheDocument();
    expect(within(dialog).getByTestId("planner-add-save")).toBeDisabled();
  });

  it("shows both plans again when the added meal would be hidden", async () => {
    signInToFamily("edit");
    mocks.addMealPlanItem.mockResolvedValue(undefined);
    renderPlanner();
    await screen.findByTestId("meal-planner-week");
    showPlans("Mine");

    const dialog = await startAddingFamilyMeal();
    fireEvent.click(within(dialog).getByTestId("planner-add-save"));

    await waitFor(() => expect(slot("dinner")).toHaveTextContent("Pizza"));
  });

  it("shows a view-only member the family plan without ways to add", async () => {
    signInToFamily("view");
    renderPlanner();
    await screen.findByTestId("meal-planner-week");

    showPlans("Family");

    expect(screen.getByText(/You can view the family plan/).parentElement).toHaveAttribute(
      "role",
      "status",
    );
    expect(screen.queryByTestId("planner-add")).not.toBeInTheDocument();
    expect(screen.queryByTestId("planner-add-lunch-2026-03-03")).not.toBeInTheDocument();
  });

  it("lets a view-only member plan for themselves without a plan choice", async () => {
    signInToFamily("view");
    renderPlanner();

    fireEvent.click(await screen.findByTestId("planner-add-lunch-2026-03-03"));

    expect(await screen.findByTestId("planner-add-dialog")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Family plan" })).not.toBeInTheDocument();
  });

  it("offers a view-only member only to view a family meal on a phone", async () => {
    signInToFamily("view");
    renderPlanner(390);

    fireEvent.click(await screen.findByTestId(`planner-menu-${familyItem.id}`));

    expect(screen.getByTestId(`planner-view-${familyItem.id}`)).toBeInTheDocument();
    expect(screen.queryByTestId(`planner-move-${familyItem.id}`)).not.toBeInTheDocument();
    expect(screen.queryByTestId(`planner-remove-${familyItem.id}`)).not.toBeInTheDocument();
  });

  it("says nothing is planned on a phone when a view-only member cannot add", async () => {
    signInToFamily("view");
    renderPlanner(390);
    await screen.findByTestId("meal-planner-day");

    showPlans("Family");

    expect(screen.getAllByText("Nothing planned")).toHaveLength(3);
    expect(screen.queryByRole("button", { name: /^Add / })).not.toBeInTheDocument();
  });

  it("offers to retry under the family filter when the members cannot be loaded", async () => {
    signInToFamily("edit");
    mocks.listMealPlanAccess.mockRejectedValueOnce(new Error("refused"));
    renderPlanner();
    await screen.findByTestId("meal-planner-week");
    showPlans("Family");

    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await screen.findByTestId("planner-add")).toBeInTheDocument();
  });

  it("counts a meal for everyone and leaves out a meal the person does not eat", async () => {
    signInToFamily("edit");
    const forEveryone = { ...familyItem, everyone: true, assignees: [] };
    const forOther = { ...familyItem, id: "3c4d5e6f-7a8b-4c9d-8e1f-2a3b4c5d6e7f" };
    mocks.listMealPlans.mockResolvedValue({
      plans: [planOf("personal", true, item), planOf("family", true, forEveryone, forOther)],
    });

    renderPlanner();

    await waitFor(() =>
      expect(screen.getByTestId("planner-day-total-2026-03-02")).toHaveTextContent("840 kcal"),
    );
  });
});
