// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const listItemRowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto auto",
  alignItems: "center",
  gap: tokens.space[2],
  minHeight: "2.75rem",
  padding: `0 ${tokens.space[1]}`,
  borderBottom: `1px solid ${cssVar("color-line")}`,
};

export const listItemDoneTextStyle: CSSProperties = {
  color: cssVar("color-muted"),
  textDecoration: "line-through",
};
