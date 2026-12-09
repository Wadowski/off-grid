// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const sharedSharerRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[3],
  minHeight: "3.5rem",
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const sharedSharerTextStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  gap: tokens.space[1],
  minWidth: 0,
};

export const sharedSharerTitlesStyle: CSSProperties = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  color: cssVar("color-muted"),
};

export const sharedSharerCountStyle: CSSProperties = {
  flexShrink: 0,
  color: cssVar("color-outline"),
  fontWeight: cssVar("font-weight-medium"),
};
