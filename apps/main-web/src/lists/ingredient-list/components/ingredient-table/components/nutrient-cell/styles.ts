// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const nutrientCellStyle: CSSProperties = {
  padding: `${tokens.space[1]} ${tokens.space[8]}`,
  textAlign: "right",
  whiteSpace: "nowrap",
  fontFamily: tokens.font.family.mono,
};
