// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";
import { FILE_ROW_HEIGHT } from "../constants.js";
import { fileNameStyle } from "../files/styles.js";

export const fileTableRowStyle = (selected: boolean): CSSProperties => ({
  height: FILE_ROW_HEIGHT,
  background: selected ? cssVar("color-accent-soft") : "transparent",
  color: cssVar("color-fg"),
});

export const fileTableCellStyle: CSSProperties = {
  padding: `${cssVar("space-2")} ${cssVar("space-3")}`,
  borderBottom: `1px solid ${cssVar("color-line")}`,
  verticalAlign: "middle",
  minWidth: 0,
  whiteSpace: "nowrap",
  overflow: "hidden",
};

export const fileTableNameCellStyle = (selected: boolean): CSSProperties => ({
  ...fileTableCellStyle,
  boxShadow: selected
    ? `inset ${cssVar("selected-row-bar-width")} 0 0 ${cssVar("color-accent")}`
    : "none",
});

export const fileTableSizeCellStyle: CSSProperties = {
  ...fileTableCellStyle,
  textAlign: "end",
};

export const fileTableActivatorStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: cssVar("space-3"),
  minWidth: 0,
  borderRadius: cssVar("radius-md"),
};

export const fileTableNameStyle: CSSProperties = {
  ...fileNameStyle,
  minWidth: 0,
};

export const fileTableActionsCellStyle: CSSProperties = {
  ...fileTableCellStyle,
  padding: `${cssVar("space-1")} ${cssVar("space-1")}`,
  textAlign: "end",
};
