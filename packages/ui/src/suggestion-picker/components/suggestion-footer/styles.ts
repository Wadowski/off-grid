// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";

export const suggestionFooterStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  gap: tokens.space[2],
  padding: `${tokens.space[2]} ${tokens.space[4]} ${tokens.space[1]}`,
  borderTop: `1px solid ${cssVar("color-line")}`,
  color: cssVar("color-muted"),
};

export const suggestionHintsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: tokens.space[2],
};

export const suggestionKeyStyle: CSSProperties = {
  display: "inline-block",
  marginRight: tokens.space[1],
  padding: `0 ${tokens.space[1]}`,
  border: `1px solid ${cssVar("color-line")}`,
  borderBottomWidth: "2px",
  borderRadius: cssVar("radius-sm"),
  background: cssVar("color-surface-low"),
  fontFamily: cssVar("font-family-base"),
};

export const suggestionSeparatorStyle: CSSProperties = {
  marginRight: tokens.space[2],
};
