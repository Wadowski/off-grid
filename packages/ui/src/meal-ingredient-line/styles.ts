// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const mealIngredientLineStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: cssVar("space-2"),
  minHeight: "2rem",
};

export const mealIngredientQuantityStyle: CSSProperties = {
  flexShrink: 0,
  fontFamily: cssVar("font-family-mono"),
  fontSize: cssVar("font-size-body-md"),
};
