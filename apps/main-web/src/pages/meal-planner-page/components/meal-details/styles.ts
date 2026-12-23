// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mealDetailsStyle: CSSProperties = {
  display: "inline-flex",
  gap: tokens.space[1],
  whiteSpace: "nowrap",
  color: cssVar("color-muted"),
};
