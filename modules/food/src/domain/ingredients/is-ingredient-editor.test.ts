// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isIngredientEditor } from "./is-ingredient-editor.js";

describe("isIngredientEditor", () => {
  it("lets the creator edit", () => {
    expect(isIngredientEditor("user-1", "user-1")).toBe(true);
  });

  it("refuses anyone else", () => {
    expect(isIngredientEditor("user-1", "user-2")).toBe(false);
  });
});
