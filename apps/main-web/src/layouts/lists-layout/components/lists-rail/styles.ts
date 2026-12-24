// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const listsRailStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[4],
  boxSizing: "border-box",
  color: cssVar("color-fg"),
  minWidth: 0,
  maxHeight: "100%",
  overflowY: "auto",
};

export const listsRailSectionsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  minWidth: 0,
};

export const listsRailSubheadingStyle: CSSProperties = {
  padding: `${tokens.space[8]} ${tokens.space[2]} 0`,
  color: cssVar("color-muted"),
};

export const listsRailDividerStyle: CSSProperties = {
  width: "100%",
  margin: 0,
  border: 0,
  borderTop: `1px solid ${cssVar("color-line")}`,
};
