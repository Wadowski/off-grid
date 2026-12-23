// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toUnitOptions } from "./to-unit-options.js";

const codes = (unit: "g" | "ml" | "piece") => toUnitOptions(unit).map((option) => option.value);

describe("toUnitOptions", () => {
  it("offers the mass units storage can hold for an ingredient stored in grams", () => {
    expect(codes("g")).toEqual(["mg", "g", "kg", "oz", "lb"]);
  });

  it("offers only volume units for an ingredient stored in millilitres", () => {
    expect(codes("ml")).toEqual(["ml", "l", "tsp", "tbsp", "cup", "fl_oz"]);
  });

  it("offers only the count for an ingredient stored in pieces", () => {
    expect(codes("piece")).toEqual(["piece"]);
  });

  it("labels each unit readably", () => {
    expect(toUnitOptions("ml").at(-1)).toEqual({ value: "fl_oz", label: "fl oz" });
  });
});
