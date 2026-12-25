// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noMealsContentStyle: CSSProperties = {
  display: "grid",
  justifyItems: "center",
  gap: tokens.space[7],
  padding: `${tokens.space[4]} 0`,
  textAlign: "center",
};

export const noMealsLinkStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "2.75rem",
};
