// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const mobileListChecklistTileSize = "1.25rem";

export const mobileListChecklistPillStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  padding: tokens.space[2],
  borderRadius: tokens.radius.md,
  background: cssVar("color-surface-low"),
};

export const mobileListChecklistBodyStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  flex: 1,
  minWidth: 0,
};

export const mobileListChecklistRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};
