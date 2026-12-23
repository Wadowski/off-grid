// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMealDetailStep } from "./to-meal-details.js";

const plainStep = {
  instruction: "Cook the oats",
  durationMinutes: null,
  prepLeadTimeMinutes: null,
  prepLabel: null,
};

describe("toMealDetailStep", () => {
  it("keeps a step without prep as only its instruction", () => {
    expect(toMealDetailStep(plainStep)).toEqual({ instruction: "Cook the oats" });
  });

  it("turns a lead time in minutes into hours for the prep callout", () => {
    const step = toMealDetailStep({
      ...plainStep,
      prepLeadTimeMinutes: 120,
      prepLabel: "Marinate",
    });

    expect(step).toEqual({
      instruction: "Cook the oats",
      prep: { leadTimeHours: 2, prepLabel: "Marinate" },
    });
  });
});
