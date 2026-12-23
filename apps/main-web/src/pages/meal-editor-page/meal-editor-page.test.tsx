// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { MealEditorPage } from "./meal-editor-page.js";

const mocks = vi.hoisted(() => ({
  loadMealForEditing: vi.fn(),
  publishMealVersion: vi.fn(),
  createMeal: vi.fn(),
  forkMealVersion: vi.fn(),
}));

vi.mock("../../meals/load-meal-for-editing.js", () => ({
  loadMealForEditing: mocks.loadMealForEditing,
}));

vi.mock("../../api/web-api-client.js", () => ({
  webFoodClient: {
    publishMealVersion: mocks.publishMealVersion,
    createMeal: mocks.createMeal,
    forkMealVersion: mocks.forkMealVersion,
  },
}));

vi.mock("../../files/files-api.js", () => ({
  getInlineFileUrl: vi.fn().mockResolvedValue("blob:cover"),
  listDrives: vi.fn(),
  uploadFile: vi.fn(),
}));

vi.mock("../../session/use-session.js", () => ({
  useSession: () => ({ status: "signedIn", user: { id: "owner" } }),
}));

vi.mock("../../food/use-ingredient-search.js", () => ({
  useIngredientSearch: () => ({ ingredients: [] }),
}));

const OIL_ID = "7f1c2d3e-0000-4000-8000-000000000002";

const COVER_ID = "7f1c2d3e-0000-4000-8000-000000000003";

const meal = (owned: boolean, coverFileId?: string) => ({
  values: {
    title: "Dressing",
    description: "",
    servings: 2,
    coverFileId,
    ingredients: [
      {
        ingredientId: OIL_ID,
        displayQuantity: 29.57,
        displayUnitCode: "ml",
        optional: false,
        storedQuantity: 29.5735,
      },
    ],
    steps: [{ instruction: "Pour" }, { instruction: "Whisk" }],
  },
  names: new Map([[OIL_ID, "Olive oil"]]),
  baseVersion: 1,
  owned,
});

const matchQueries = (matching: readonly string[]) => {
  window.matchMedia = ((query: string) => ({
    matches: matching.includes(query),
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
};

const renderEditor = () =>
  render(
    <MemoryRouter initialEntries={["/meals/abc/edit"]}>
      <Routes>
        <Route path="/meals/:mealId/edit" element={<MealEditorPage />} />
        <Route path="/meals/:mealId" element={<p>Meal details</p>} />
      </Routes>
    </MemoryRouter>,
  );

const loaded = () => screen.findByRole("textbox", { name: "Title" });

describe("MealEditorPage", () => {
  beforeEach(() => {
    matchQueries([]);
    mocks.loadMealForEditing.mockResolvedValue(meal(true));
    mocks.publishMealVersion.mockResolvedValue({});
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("reveals the lead time and label when a step needs early prep", async () => {
    renderEditor();
    await loaded();

    fireEvent.click(screen.getAllByRole("switch", { name: "Needs early prep" })[0]!);

    expect(screen.getByLabelText("Lead time (hours)")).toHaveValue(1);
    expect(screen.getByLabelText("Prep label")).toBeInTheDocument();
  });

  it("removes a step, moves focus to Add step and saves the rest", async () => {
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByRole("button", { name: "Remove step 1" }));

    expect(screen.getByRole("textbox", { name: "Step 1" })).toHaveValue("Whisk");
    expect(screen.getByRole("button", { name: "Add step" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));
    await screen.findByText("Meal details");
    expect(mocks.publishMealVersion).toHaveBeenCalledWith(
      "abc",
      expect.objectContaining({ steps: [{ instruction: "Whisk" }], basedOnVersion: 1 }),
    );
  });

  it("removes an ingredient and moves focus to the search field", async () => {
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByRole("button", { name: "Remove Olive oil" }));

    expect(
      screen.queryByRole("spinbutton", { name: "Quantity of Olive oil" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search ingredients" })).toHaveFocus();
  });

  it("converts the chosen unit to the stored one when saving", async () => {
    renderEditor();
    await loaded();

    fireEvent.change(screen.getByRole("combobox", { name: "Unit for Olive oil" }), {
      target: { value: "tbsp" },
    });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Quantity of Olive oil" }), {
      target: { value: "2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    await waitFor(() => expect(mocks.publishMealVersion).toHaveBeenCalled());
    expect(mocks.publishMealVersion.mock.calls[0]?.[1]).toMatchObject({
      ingredients: [{ ingredientId: OIL_ID, quantity: 29.5735 }],
    });
  });

  it("keeps the stored quantity when only the title is edited", async () => {
    renderEditor();

    fireEvent.change(await loaded(), { target: { value: "Vinaigrette" } });
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    await waitFor(() => expect(mocks.publishMealVersion).toHaveBeenCalled());
    expect(mocks.publishMealVersion.mock.calls[0]?.[1]).toMatchObject({
      title: "Vinaigrette",
      ingredients: [{ ingredientId: OIL_ID, quantity: 29.5735 }],
    });
  });

  it("keeps the cover from the Details card when saving", async () => {
    mocks.loadMealForEditing.mockResolvedValue(meal(true, COVER_ID));
    renderEditor();
    await loaded();

    expect(screen.getByTestId("meal-fields-card")).toContainElement(
      screen.getByTestId("meal-cover-field"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    await waitFor(() => expect(mocks.publishMealVersion).toHaveBeenCalled());
    expect(mocks.publishMealVersion.mock.calls[0]?.[1]).toMatchObject({ coverFileId: COVER_ID });
  });

  it("sends no cover after it is removed", async () => {
    mocks.loadMealForEditing.mockResolvedValue(meal(true, COVER_ID));
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByTestId("meal-cover-remove"));
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    await waitFor(() => expect(mocks.publishMealVersion).toHaveBeenCalled());
    expect(mocks.publishMealVersion.mock.calls[0]?.[1]).not.toHaveProperty("coverFileId");
  });

  it("says the meal could not be saved when a quantity is empty", async () => {
    renderEditor();
    await loaded();

    fireEvent.change(screen.getByRole("spinbutton", { name: "Quantity of Olive oil" }), {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save meal" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The meal could not be saved. Try again.",
    );
    expect(mocks.publishMealVersion).not.toHaveBeenCalled();
  });

  it("offers only a branch to someone who does not own the meal", async () => {
    mocks.loadMealForEditing.mockResolvedValue(meal(false));
    renderEditor();

    expect(await loaded()).toBeDisabled();
    expect(screen.getByRole("button", { name: "Branch" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save meal" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Remove/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("returns to the meal without saving on Cancel", async () => {
    renderEditor();
    await loaded();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(await screen.findByText("Meal details")).toBeInTheDocument();
    expect(mocks.publishMealVersion).not.toHaveBeenCalled();
  });

  it("moves the primary action to a bottom bar on a phone and drops Cancel", async () => {
    matchQueries([PHONE_CHROME_MEDIA_QUERY]);
    renderEditor();
    await loaded();

    expect(screen.getByTestId("phone-action-bar")).toContainElement(
      screen.getByRole("button", { name: "Save meal" }),
    );
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back" })).toBeInTheDocument();
  });

  it("offers a retry when the meal cannot be loaded", async () => {
    mocks.loadMealForEditing.mockRejectedValueOnce(new Error("offline"));
    renderEditor();

    expect(await screen.findByRole("alert")).toHaveTextContent("The meal could not be loaded.");
    expect(screen.getByRole("button", { name: "Save meal" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await loaded()).toHaveValue("Dressing");
  });
});
