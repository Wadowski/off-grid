// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FILE_GRID_TEMPLATE_COLUMNS, FILE_TABLE_HEADER_HEIGHT, cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import type { FolderLoadingLayout } from "./types.js";

const listStyle: CSSProperties = {
  display: "grid",
  minWidth: 0,
};

const gridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: FILE_GRID_TEMPLATE_COLUMNS,
  gap: tokens.space[3],
};

export const loadingTableHeaderStyle: CSSProperties = {
  boxSizing: "border-box",
  height: FILE_TABLE_HEADER_HEIGHT,
  borderBottom: `1px solid ${cssVar("color-line")}`,
};

export const folderLoadingStyleFor = (layout: FolderLoadingLayout): CSSProperties =>
  layout === "grid" ? gridStyle : listStyle;
