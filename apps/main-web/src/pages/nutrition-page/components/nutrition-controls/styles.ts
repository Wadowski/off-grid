// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const controlsRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: tokens.space[2],
};

export const controlsStackStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[8],
};

export const centeredArrowsStyle: CSSProperties = {
  display: "flex",
  justifyContent: "center",
};
