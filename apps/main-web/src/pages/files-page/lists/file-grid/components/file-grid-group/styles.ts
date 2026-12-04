// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FILE_GRID_TEMPLATE_COLUMNS, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const fileGridGroupStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: FILE_GRID_TEMPLATE_COLUMNS,
  gap: tokens.space[3],
  minWidth: 0,
};

export const fileGridGroupItemStyle: CSSProperties = {
  minWidth: 0,
};
