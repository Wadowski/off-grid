// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../css-var.js";
import { tokens } from "../../tokens.js";
import type { CSSProperties } from "react";

export const folderRowTileSize = "2rem";

export const folderRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[3],
  minHeight: "3.5rem",
  padding: `${tokens.space[8]} ${tokens.space[3]}`,
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const folderRowLabelStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

export const folderRowCountStyle: CSSProperties = {
  flexShrink: 0,
  color: cssVar("color-outline"),
  fontWeight: cssVar("font-weight-medium"),
};
