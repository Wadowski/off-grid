// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const rowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[8],
  padding: `${tokens.space[7]} ${tokens.space[1]} ${tokens.space[7]} ${tokens.space[8]}`,
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  color: cssVar("color-fg"),
  listStyle: "none",
};

export const rowBodyStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  gap: "2px",
};

export const rowTitleStyle: CSSProperties = {
  fontSize: tokens.font.size["body-lg"],
  fontWeight: tokens.font.weight.semibold,
  overflowWrap: "anywhere",
};

export const rowMetaStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  columnGap: tokens.space[1],
  color: cssVar("color-muted"),
};
