// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const filtersSheetStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
  padding: tokens.space[5],
};

export const filtersSheetActionsStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: tokens.space[2],
};
