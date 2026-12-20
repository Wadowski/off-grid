// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const checkboxGroupStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
};

export const checkboxListStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  gridTemplateColumns: "repeat(auto-fill, minmax(12rem, 1fr))",
};
