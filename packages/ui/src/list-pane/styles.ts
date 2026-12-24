// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../css-var.js";
import { tokens } from "../tokens.js";
import type { CSSProperties } from "react";

export const listPaneStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[3],
  boxSizing: "border-box",
  minWidth: 0,
  minHeight: "20rem",
  maxHeight: "100%",
  overflowY: "auto",
  padding: tokens.space[4],
  borderRadius: tokens.radius.lg,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
};

export const listPanePlainStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  alignContent: "start",
  gap: tokens.space[3],
  minWidth: 0,
  maxHeight: "100%",
  overflowY: "auto",
  color: cssVar("color-fg"),
};
