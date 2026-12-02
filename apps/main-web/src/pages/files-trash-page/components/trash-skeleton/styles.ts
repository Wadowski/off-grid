// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  cssVar,
  FILE_ROW_HEIGHT,
  FILE_TABLE_ACTIONS_WIDTH_BY_VARIANT,
  FILE_TABLE_COLUMNS_BY_VARIANT,
  tokens,
} from "@offgrid/ui";
import type { CSSProperties } from "react";

const trashWidthOf = (key: "modified" | "size"): string =>
  FILE_TABLE_COLUMNS_BY_VARIANT.trash.find((column) => column.key === key)?.width ?? "auto";

export const trashTableRowSkeletonStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: `minmax(0, 1fr) ${trashWidthOf("modified")} ${trashWidthOf("size")} ${FILE_TABLE_ACTIONS_WIDTH_BY_VARIANT.trash}`,
  alignItems: "center",
  gap: tokens.space[3],
  minHeight: FILE_ROW_HEIGHT,
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
  borderBottom: `1px solid ${cssVar("color-line")}`,
};

export const trashPhoneRowSkeletonStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "2.5rem minmax(0, 1fr)",
  alignItems: "center",
  gap: tokens.space[3],
  minHeight: FILE_ROW_HEIGHT,
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
};

export const trashSkeletonTextStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};
