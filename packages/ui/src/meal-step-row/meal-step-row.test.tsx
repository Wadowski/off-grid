// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { MealStepRow } from "./meal-step-row.js";

const renderStep = (prep?: { leadTimeHours: number; prepLabel: string }) =>
  renderWithI18n(
    <ol>
      <MealStepRow number={1} instruction="Marinate the salmon" prep={prep} />
    </ol>,
  );

describe("MealStepRow", () => {
  it("shows the step number and instruction", () => {
    renderStep();

    expect(screen.getByText("Step 1")).toBeInTheDocument();
    expect(screen.getByText("Marinate the salmon")).toBeInTheDocument();
  });

  it("shows no prep callout when the step needs no early prep", () => {
    renderStep();

    expect(screen.queryByText("Early prep")).not.toBeInTheDocument();
  });

  it("shows the early prep callout with its lead time and label", () => {
    renderStep({ leadTimeHours: 2, prepLabel: "Marinate" });

    expect(screen.getByText("Early prep")).toBeInTheDocument();
    expect(screen.getByText("Marinate")).toBeInTheDocument();
    expect(screen.getByText("2 h ahead")).toBeInTheDocument();
  });
});
