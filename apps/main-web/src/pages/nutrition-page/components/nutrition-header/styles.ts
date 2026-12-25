// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const nutritionHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const nutritionTitleRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[5],
};

export const nutritionHeaderStackStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[8],
};

export const nutritionTodayStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "1.5rem",
  whiteSpace: "nowrap",
};
