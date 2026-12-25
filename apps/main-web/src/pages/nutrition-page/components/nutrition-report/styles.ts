// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const reportStyle = (wide: boolean): CSSProperties => ({
  display: "grid",
  gridTemplateColumns: wide ? "minmax(0, 1.8fr) minmax(0, 1fr)" : "minmax(0, 1fr)",
  gap: tokens.space[8],
  alignItems: "start",
});

export const reportColumnStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[8],
  minWidth: 0,
};
