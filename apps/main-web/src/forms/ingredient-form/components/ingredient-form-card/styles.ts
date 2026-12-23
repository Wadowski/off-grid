// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const formCardBodyStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[8],
  minWidth: 0,
};

export const formCardTitleStyle: CSSProperties = {
  fontSize: tokens.font.size["headline-sm"],
  lineHeight: tokens.font.lineHeight["headline-sm"],
};
