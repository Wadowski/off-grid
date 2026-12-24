// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const ingredientFiltersStyle = (phone: boolean): CSSProperties => ({
  display: "grid",
  gridTemplateColumns: phone ? "minmax(0, 1fr)" : "minmax(0, 20rem) minmax(0, 1fr)",
  gap: phone ? tokens.space[3] : tokens.space[2],
  alignItems: "start",
});

export const categoryChipsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[2],
  paddingTop: tokens.space[1],
};
