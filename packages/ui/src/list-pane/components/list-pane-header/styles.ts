// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const listPaneHeaderStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};

export const listPaneHeaderSortRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  color: cssVar("color-muted"),
};

export const listPaneHeaderSortControlStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
};

export const listPaneHeaderTitleRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const listPaneHeaderTitleStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  minWidth: 0,
  color: cssVar("color-fg"),
};

export const listPaneHeaderToolsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
};

export const listPaneHeaderFilterStyle: CSSProperties = {
  flex: "1 1 8rem",
  minWidth: 0,
};
