// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noMealsStyle: CSSProperties = {
  display: "grid",
  alignContent: "center",
  minHeight: "65vh",
  background: cssVar("color-surface"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  borderRadius: cssVar("radius-lg"),
};
