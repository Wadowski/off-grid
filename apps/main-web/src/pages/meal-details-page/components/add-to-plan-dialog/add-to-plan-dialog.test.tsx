// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AddToPlanDialog } from "./add-to-plan-dialog.js";

const mocks = vi.hoisted(() => ({ addMealPlanItem: vi.fn() }));

vi.mock("../../../../food/food-api.js", () => ({ addMealPlanItem: mocks.addMealPlanItem }));

const onAdded = vi.fn();

const renderDialog = () =>
  render(<AddToPlanDialog mealId="meal-1" onCancel={vi.fn()} onAdded={onAdded} />);

describe("AddToPlanDialog", () => {
  const originalShowModal = HTMLDialogElement.prototype.showModal;

  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-03-01T12:00:00.000Z"));
    mocks.addMealPlanItem.mockResolvedValue({});
  });

  afterEach(() => {
    cleanup();
    HTMLDialogElement.prototype.showModal = originalShowModal;
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("starts on today and breakfast", () => {
    renderDialog();

    expect(screen.getByLabelText("Date")).toHaveValue("2026-03-01");
    expect(screen.getByRole("combobox", { name: "Meal type" })).toHaveValue("breakfast");
  });

  it("shows a visible label for the meal type", () => {
    renderDialog();

    expect(screen.getByText("Meal type").closest("label")).toHaveAttribute(
      "for",
      screen.getByRole("combobox", { name: "Meal type" }).id,
    );
  });

  it("adds the meal on the chosen date and type, then reports the date", async () => {
    renderDialog();
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2026-03-04" } });
    fireEvent.change(screen.getByTestId("meal-add-to-plan-type"), { target: { value: "lunch" } });

    fireEvent.click(screen.getByTestId("meal-add-to-plan-confirm"));

    await waitFor(() => expect(onAdded).toHaveBeenCalledWith("2026-03-04"));
    expect(mocks.addMealPlanItem).toHaveBeenCalledWith("2026-03-04", {
      mealId: "meal-1",
      foodType: "lunch",
    });
  });

  it("stays open with an error when the meal cannot be added", async () => {
    mocks.addMealPlanItem.mockRejectedValue(new Error("offline"));
    renderDialog();

    fireEvent.click(screen.getByTestId("meal-add-to-plan-confirm"));

    expect(await screen.findByText("The meal could not be added to the plan. Try again.")).toBe(
      screen.getByRole("alert"),
    );
    expect(screen.getByTestId("meal-add-to-plan-dialog")).toBeInTheDocument();
    expect(onAdded).not.toHaveBeenCalled();
  });

  it("cannot add without a date", () => {
    renderDialog();

    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "" } });

    expect(screen.getByTestId("meal-add-to-plan-confirm")).toBeDisabled();
  });
});
