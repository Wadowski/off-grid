// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  FILE_ROW_HEIGHT,
  cssVar,
  FILE_TABLE_ACTIONS_WIDTH_BY_VARIANT,
  FILE_TABLE_COLUMNS,
  tokens,
} from "@offgrid/ui";
import type { CSSProperties } from "react";

const widthOf = (key: "size" | "type"): string =>
  FILE_TABLE_COLUMNS.find((column) => column.key === key)?.width ?? "auto";

export const loadingTableRowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: `minmax(0, 1fr) ${widthOf("size")} ${widthOf("type")} ${FILE_TABLE_ACTIONS_WIDTH_BY_VARIANT.files}`,
  alignItems: "center",
  gap: tokens.space[3],
  minHeight: `calc(${FILE_ROW_HEIGHT} + 1px)`,
  borderBottom: `1px solid ${cssVar("color-line")}`,
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
};

export const loadingNameStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[3],
  minWidth: 0,
};
