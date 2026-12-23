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
  it("names the step number for assistive technology and shows the instruction", () => {
    renderStep();

    expect(screen.getByText("Step 1")).toBeInTheDocument();
    expect(screen.getByText("1")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Marinate the salmon")).toBeInTheDocument();
  });

  it("shows no prep callout when the step needs no early prep", () => {
    renderStep();

    expect(screen.queryByText(/Early prep/)).not.toBeInTheDocument();
  });

  it("shows the early prep callout with its label and lead time", () => {
    renderStep({ leadTimeHours: 2, prepLabel: "Marinate" });

    expect(screen.getByText("Early prep: Marinate, 2 h ahead")).toBeInTheDocument();
  });
});
