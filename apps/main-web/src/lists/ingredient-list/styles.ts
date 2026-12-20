// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const ingredientListStyle: CSSProperties = {
  listStyle: "none",
  margin: 0,
  padding: 0,
  display: "grid",
  gap: tokens.space[1],
};

export const ingredientListFooterStyle: CSSProperties = {
  display: "flex",
  justifyContent: "center",
  paddingTop: tokens.space[3],
};
