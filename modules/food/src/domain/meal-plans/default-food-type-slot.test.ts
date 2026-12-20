// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { defaultFoodTypeSlot } from "./default-food-type-slot.js";

describe("defaultFoodTypeSlot", () => {
  it("gives each food type its start time and duration", () => {
    expect(defaultFoodTypeSlot("breakfast")).toEqual({ startTime: "08:00", durationMinutes: 30 });
    expect(defaultFoodTypeSlot("lunch")).toEqual({ startTime: "13:00", durationMinutes: 45 });
    expect(defaultFoodTypeSlot("dinner")).toEqual({ startTime: "18:00", durationMinutes: 60 });
    expect(defaultFoodTypeSlot("snack")).toEqual({ startTime: "16:00", durationMinutes: 15 });
  });
});
