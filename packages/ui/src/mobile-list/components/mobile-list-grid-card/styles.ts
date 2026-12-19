// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const mobileListGridCardStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[2],
  minHeight: "8rem",
  padding: tokens.space[3],
  borderRadius: tokens.radius.lg,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const mobileListGridCardFooterStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  color: cssVar("color-muted"),
};
