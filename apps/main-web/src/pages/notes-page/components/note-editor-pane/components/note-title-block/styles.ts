// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noteTitleTileSize = "2.5rem";

export const noteTitleBlockStyle: CSSProperties = {
  display: "flex",
  alignItems: "start",
  gap: tokens.space[3],
  minWidth: 0,
};

export const noteTitleBlockTextStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[1],
  minWidth: 0,
};
