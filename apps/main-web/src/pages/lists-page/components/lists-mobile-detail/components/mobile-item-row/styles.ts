// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mobileItemRowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto auto",
  alignItems: "center",
  columnGap: tokens.space[8],
  minHeight: "3.25rem",
  padding: `0 ${tokens.space[2]} 0 ${tokens.space[8]}`,
  background: cssVar("color-surface"),
};

export const mobileItemEditingRowStyle: CSSProperties = {
  ...mobileItemRowStyle,
  gridTemplateColumns: "minmax(0, 1fr)",
};

export const mobileItemTextStyle: CSSProperties = {
  minWidth: 0,
};

export const mobileItemDoneTextStyle: CSSProperties = {
  textDecoration: "line-through",
  color: cssVar("color-muted"),
};
