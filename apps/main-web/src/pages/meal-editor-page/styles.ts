// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mealEditorPageStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[8],
};

export const mealEditorGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 24rem), 1fr))",
  alignItems: "start",
  gap: tokens.space[4],
};

export const mealEditorColumnStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[4],
  minWidth: 0,
};
